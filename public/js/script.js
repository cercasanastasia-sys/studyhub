/* =========================================================
   StudyHub — фронтенд поверх настоящего API (см. /server)
   Все данные теперь приходят с сервера, ничего не захардкожено.
   ========================================================= */

(function () {
  'use strict';

  var TOKEN_KEY = 'studyhub_token';
  var USER_KEY = 'studyhub_user';

  /* ---------- Авторизация: хранение токена и пользователя ---------- */

  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY); } catch (e) { return null; }
  }
  function getUser() {
    try {
      var raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function setAuth(token, user) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch (e) { /* приватный режим браузера и т.п. — просто не сохранится */ }
  }
  function clearAuth() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    } catch (e) {}
  }
  function isLoggedIn() { return !!getToken(); }

  /* Если страница требует входа, а пользователь не авторизован —
     отправляем на login.html и запоминаем, куда вернуться после входа. */
  function requireAuthOrRedirect() {
    if (isLoggedIn()) return true;
    var next = encodeURIComponent(location.pathname.split('/').pop() + location.search);
    window.location.href = 'login.html?next=' + next;
    return false;
  }

  function redirectAfterAuth() {
    var allowed = ['index.html', 'upload.html', 'profile.html', 'work.html', ''];
    var params = new URLSearchParams(location.search);
    var next = params.get('next');
    var base = next ? next.split('?')[0] : '';
    window.location.href = (next && allowed.indexOf(base) !== -1) ? next : 'index.html';
  }

  /* ---------- Обёртка над fetch: подставляет токен, парсит JSON и ошибки ---------- */

  function api(path, opts) {
    opts = opts || {};
    var headers = Object.assign({}, opts.headers || {});
    var token = getToken();
    if (token) headers['Authorization'] = 'Bearer ' + token;

    var isFormData = (typeof FormData !== 'undefined') && opts.body instanceof FormData;
    if (opts.body && !isFormData && typeof opts.body !== 'string') {
      headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(opts.body);
    }

    return fetch(path, Object.assign({}, opts, { headers: headers })).then(function (res) {
      return res.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
        if (!res.ok) {
          var message = (data && data.error) || ('Ошибка запроса (' + res.status + ')');
          var error = new Error(message);
          error.status = res.status;
          throw error;
        }
        return data;
      });
    });
  }

  /* ---------- Мелкие утилиты ---------- */

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function escapeHtml(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function wordForm(n, forms) {
    var mod10 = n % 10, mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return forms[0];
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
    return forms[2];
  }

  function formatDate(iso) {
    var d = new Date(iso);
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  var MONTHS_GEN = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  function formatMonthYear(iso) {
    var d = new Date(iso);
    return MONTHS_GEN[d.getMonth()] + ' ' + d.getFullYear();
  }

  function formatRelative(iso) {
    var diffSec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
    if (diffSec < 60) return 'только что';
    var diffMin = Math.round(diffSec / 60);
    if (diffMin < 60) return diffMin + ' ' + wordForm(diffMin, ['минуту', 'минуты', 'минут']) + ' назад';
    var diffHour = Math.round(diffMin / 60);
    if (diffHour < 24) return diffHour + ' ' + wordForm(diffHour, ['час', 'часа', 'часов']) + ' назад';
    var diffDay = Math.round(diffHour / 24);
    if (diffDay < 7) return diffDay + ' ' + wordForm(diffDay, ['день', 'дня', 'дней']) + ' назад';
    return formatDate(iso);
  }

  // Цвет — чисто оформление на клиенте: детерминированно выводим оттенок
  // из id, чтобы у одного автора/типа файла цвет был стабильным всегда.
  function hashString(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
    return h;
  }
  var AUTHOR_HUES = [296, 200, 60, 340, 150, 25, 250, 80, 190, 320];
  function authorColorFor(authorId) {
    var hue = AUTHOR_HUES[hashString(authorId || 'x') % AUTHOR_HUES.length];
    return 'oklch(70% 0.15 ' + hue + ')';
  }
  var FILE_COLORS = {
    PDF: 'oklch(64% 0.15 25)', TXT: 'oklch(58% 0.01 260)',
    DOC: 'oklch(62% 0.13 250)', DOCX: 'oklch(62% 0.13 250)', ODT: 'oklch(62% 0.13 250)',
    PPT: 'oklch(62% 0.13 250)', PPTX: 'oklch(62% 0.13 250)',
    XLS: 'oklch(65% 0.13 150)', XLSX: 'oklch(65% 0.13 150)',
    ZIP: 'oklch(70% 0.13 80)', RAR: 'oklch(70% 0.13 80)', '7Z': 'oklch(70% 0.13 80)',
    PNG: 'oklch(65% 0.13 150)', JPG: 'oklch(65% 0.13 150)', JPEG: 'oklch(65% 0.13 150)', GIF: 'oklch(65% 0.13 150)'
  };
  function fileColorFor(ext) { return FILE_COLORS[(ext || '').toUpperCase()] || 'oklch(55% 0.01 260)'; }

  function fillSelectOptions(select, values, allLabel) {
    if (!select) return;
    var current = select.value;
    var optionsHtml = values.map(function (v) {
      return '<option value="' + escapeHtml(v) + '">' + escapeHtml(v) + '</option>';
    }).join('');
    select.innerHTML = (allLabel !== null ? '<option value="">' + escapeHtml(allLabel) + '</option>' : '') + optionsHtml;
    if (values.indexOf(current) !== -1) select.value = current;
  }

  /* ---------- Мобильное меню ---------- */

  function initNavToggle() {
    var toggle = qs('.nav-toggle');
    var nav = qs('.main-nav');
    if (!toggle || !nav) return;
    toggle.addEventListener('click', function () {
      var isOpen = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  /* ---------- Уведомление ---------- */

  var toastTimer = null;
  function showToast(message) {
    var toast = qs('#toast');
    if (!toast) return;
    toast.textContent = '';
    var icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    icon.setAttribute('width', '16');
    icon.setAttribute('height', '16');
    icon.setAttribute('viewBox', '0 0 24 24');
    icon.setAttribute('fill', 'none');
    icon.innerHTML = '<path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>';
    var text = document.createElement('span');
    text.textContent = message;
    toast.appendChild(icon);
    toast.appendChild(text);
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 3200);
  }

  /* ---------- Шапка: показываем/прячем "Войти" / аватар / "Выйти" ---------- */

  function initHeaderAuth() {
    var loggedIn = isLoggedIn();
    var user = getUser();
    var uploadBtn = qs('#uploadBtn');
    var avatarLink = qs('#avatarLink');
    var loginBtn = qs('#loginBtn');
    var logoutBtn = qs('#logoutBtn');

    if (uploadBtn) uploadBtn.style.display = loggedIn ? '' : 'none';
    if (avatarLink) {
      avatarLink.style.display = loggedIn ? '' : 'none';
      if (loggedIn && user) avatarLink.textContent = user.initial || (user.name || '?').charAt(0).toUpperCase();
    }
    if (loginBtn) loginBtn.style.display = loggedIn ? 'none' : '';
    if (logoutBtn) {
      logoutBtn.style.display = loggedIn ? '' : 'none';
      logoutBtn.onclick = function () {
        clearAuth();
        window.location.href = 'login.html';
      };
    }

    // Тихо проверяем, что токен ещё валиден (истекает через 30 дней) —
    // если нет, разлогиниваем без лишнего шума.
    if (loggedIn) {
      api('/api/me').then(function (res) {
        setAuth(getToken(), res.user);
      }).catch(function (err) {
        if (err.status === 401) { clearAuth(); initHeaderAuth(); }
      });
    }
  }

  /* ---------- Карточка работы ---------- */

  function workCardHtml(w) {
    var fileColor = fileColorFor(w.fileExt);
    var authorColor = authorColorFor(w.authorId);
    return (
      '<a class="work-card" href="work.html?id=' + encodeURIComponent(w.id) + '">' +
        '<div class="work-card__thumb">' +
          '<div class="file-badge">' +
            '<span class="file-badge__dot" style="background:' + fileColor + '"></span>' +
            '<span class="mono">' + escapeHtml(w.fileExt) + '</span>' +
          '</div>' +
          '<svg width="34" height="34" viewBox="0 0 24 24" fill="none">' +
            '<path d="M6 2H14L19 7V20C19 21.1 18.1 22 17 22H6C4.9 22 4 21.1 4 20V4C4 2.9 4.9 2 6 2Z" stroke="var(--text-faint)" stroke-width="1.4" stroke-linejoin="round"/>' +
            '<path d="M14 2V7H19" stroke="var(--text-faint)" stroke-width="1.4" stroke-linejoin="round"/>' +
          '</svg>' +
        '</div>' +
        '<div class="work-card__body">' +
          '<div>' +
            '<div class="work-card__title">' + escapeHtml(w.title) + '</div>' +
            '<div class="work-card__meta mono">' + escapeHtml(w.subject) + ' · ' + escapeHtml(w.course) + '</div>' +
          '</div>' +
          '<div class="work-card__footer">' +
            '<div class="work-card__author">' +
              '<span class="avatar" style="background:' + authorColor + '">' + escapeHtml(w.authorInitial) + '</span>' +
              '<span>' + escapeHtml(w.authorName) + '</span>' +
            '</div>' +
            '<div class="work-card__comments">' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M21 11.5C21 16.19 16.97 20 12 20C10.9 20 9.85 19.82 8.88 19.5L4 21L5.5 16.8C4.55 15.4 4 13.75 4 12C4 7.31 8.03 3.5 13 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 3.5V8.5M14.5 6H19.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' +
              '<span>' + w.commentsCount + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</a>'
    );
  }

  function renderGrid(grid, list, emptyMessage) {
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state">' + escapeHtml(emptyMessage || 'Ничего не найдено.') + '</div>';
      return;
    }
    grid.innerHTML = list.map(workCardHtml).join('');
  }

  /* ---------- Лента работ (index.html) ---------- */

  function initFeedPage() {
    var grid = qs('#worksGrid');
    if (!grid) return;

    var searchInput = qs('#searchInput');
    var courseSelect = qs('#courseFilter');
    var specialtySelect = qs('#specialtyFilter');
    var subjectSelect = qs('#subjectFilter');
    var sortSelect = qs('#sortFilter');
    var countLabel = qs('#resultsCount');

    api('/api/meta').then(function (meta) {
      fillSelectOptions(courseSelect, meta.courses, 'Все курсы');
      fillSelectOptions(specialtySelect, meta.specialties, 'Все специальности');
      fillSelectOptions(subjectSelect, meta.subjects, 'Все предметы');
    }).catch(function () { /* справочник не критичен — фильтры просто останутся пустыми */ });

    var debounceTimer = null;
    function scheduleApply() { clearTimeout(debounceTimer); debounceTimer = setTimeout(apply, 200); }

    function apply() {
      var params = new URLSearchParams();
      if (searchInput.value.trim()) params.set('q', searchInput.value.trim());
      if (courseSelect.value) params.set('course', courseSelect.value);
      if (specialtySelect.value) params.set('specialty', specialtySelect.value);
      if (subjectSelect.value) params.set('subject', subjectSelect.value);
      params.set('sort', sortSelect.value);

      api('/api/works?' + params.toString()).then(function (list) {
        renderGrid(grid, list, 'Ничего не найдено — попробуйте изменить фильтры или запрос.');
        if (countLabel) countLabel.textContent = list.length + ' ' + wordForm(list.length, ['работа', 'работы', 'работ']);
      }).catch(function () {
        grid.innerHTML = '<div class="empty-state">Не удалось загрузить ленту. Проверьте, что сервер запущен.</div>';
      });
    }

    if (searchInput) searchInput.addEventListener('input', scheduleApply);
    [courseSelect, specialtySelect, subjectSelect, sortSelect].forEach(function (el) {
      if (el) el.addEventListener('change', apply);
    });

    apply();
  }

  /* ---------- Личный кабинет (profile.html) ---------- */

  function initProfilePage() {
    var grid = qs('#myWorksGrid');
    if (!grid) return;
    if (!requireAuthOrRedirect()) return;

    api('/api/me').then(function (res) {
      var nameEl = qs('#profileName');
      var metaEl = qs('#profileMeta');
      var avatarEl = qs('#profileAvatar');
      var sinceEl = qs('#profileSince');
      var worksStatEl = qs('#statWorksCount');
      var commentsStatEl = qs('#statCommentsCount');
      if (nameEl) nameEl.textContent = res.user.name;
      if (metaEl) metaEl.textContent = res.user.course + ' · ' + res.user.specialty;
      if (avatarEl) avatarEl.textContent = res.user.initial;
      if (sinceEl) sinceEl.textContent = 'на платформе с ' + formatMonthYear(res.user.createdAt);
      if (worksStatEl) worksStatEl.textContent = res.stats.worksCount;
      if (commentsStatEl) commentsStatEl.textContent = res.stats.commentsLeft;
    }).catch(function () { showToast('Не удалось загрузить профиль'); });

    api('/api/me/works').then(function (list) {
      renderGrid(grid, list, 'Вы ещё не загрузили ни одной работы.');
    }).catch(function () {
      grid.innerHTML = '<div class="empty-state">Не удалось загрузить ваши работы.</div>';
    });

    var editBtn = qs('#editProfileBtn');
    if (editBtn) editBtn.addEventListener('click', function () {
      showToast('Редактирование профиля скоро появится');
    });
  }

  /* ---------- Страница одной работы (work.html) ---------- */

  function commentHtml(cm) {
    return (
      '<div class="comment">' +
        '<span class="avatar" style="background:' + authorColorFor(cm.authorId) + '">' + escapeHtml(cm.authorInitial) + '</span>' +
        '<div>' +
          '<div class="comment__head">' +
            '<span class="comment__author">' + escapeHtml(cm.authorName) + '</span>' +
            '<span class="comment__time mono">' + formatRelative(cm.createdAt) + '</span>' +
          '</div>' +
          '<div class="comment__text">' + escapeHtml(cm.text) + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function initWorkPage() {
    var root = qs('#workRoot');
    if (!root) return;

    var id = new URLSearchParams(location.search).get('id');
    if (!id) {
      root.innerHTML = '<div class="empty-state">Работа не указана. <a href="index.html">Вернуться к ленте</a></div>';
      return;
    }

    api('/api/works/' + encodeURIComponent(id)).then(function (work) {
      document.title = work.title + ' — StudyHub';
      qs('#workTitle').textContent = work.title;
      qs('#workBadgeCourse').textContent = work.course;
      qs('#workBadgeSpecialty').textContent = work.specialty;
      qs('#workBadgeSubject').textContent = work.subject;
      qs('#workAuthorInitial').textContent = work.authorInitial;
      qs('#workAuthorInitial').style.background = authorColorFor(work.authorId);
      qs('#workAuthorName').textContent = work.authorName;
      qs('#workAuthorMeta').textContent = work.course + ', ' + work.specialty;
      qs('#workDate').textContent = formatDate(work.createdAt);
      qs('#workFormat').textContent = work.fileExt;
      qs('#workSize').textContent = (work.fileSize / 1024 / 1024).toFixed(1) + ' МБ';
      qs('#workDescription').textContent = work.description || 'Автор не оставил описания.';
      qs('#downloadLink').setAttribute('href', '/api/works/' + encodeURIComponent(work.id) + '/download');

      var imageExts = ['PNG', 'JPG', 'JPEG', 'GIF'];
      var previewHost = qs('#previewHost');
      if (previewHost && imageExts.indexOf(work.fileExt) !== -1 && work.fileName) {
        previewHost.innerHTML = '<img src="/uploads/' + encodeURIComponent(work.fileName) + '" alt="" style="max-width:100%; border-radius:4px; display:block;">';
      }

      loadComments(id);
    }).catch(function () {
      root.innerHTML = '<div class="empty-state">Работа не найдена — возможно, её удалили. <a href="index.html">Вернуться к ленте</a></div>';
    });

    function loadComments(workId) {
      var list = qs('#commentList');
      var countEl = qs('#discussionCount');
      api('/api/works/' + encodeURIComponent(workId) + '/comments').then(function (comments) {
        if (countEl) countEl.textContent = comments.length;
        if (!comments.length) {
          list.innerHTML = '<div class="empty-state">Пока нет комментариев — будьте первым.</div>';
          return;
        }
        list.innerHTML = comments.map(commentHtml).join('');
      }).catch(function () {
        list.innerHTML = '<div class="empty-state">Не удалось загрузить комментарии.</div>';
      });
    }

    var form = qs('#commentForm');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (!requireAuthOrRedirect()) return;

        var textarea = qs('textarea', form);
        var value = (textarea.value || '').trim();
        if (!value) { textarea.focus(); return; }

        var submitBtn = qs('button[type=submit]', form);
        submitBtn.disabled = true;

        api('/api/works/' + encodeURIComponent(id) + '/comments', { method: 'POST', body: { text: value } })
          .then(function (comment) {
            var list = qs('#commentList');
            var empty = qs('.empty-state', list);
            if (empty) list.innerHTML = '';
            var wrap = document.createElement('div');
            wrap.innerHTML = commentHtml(comment);
            list.appendChild(wrap.firstChild);
            textarea.value = '';
            var countEl = qs('#discussionCount');
            if (countEl) countEl.textContent = String(Number(countEl.textContent || '0') + 1);
          })
          .catch(function (err) { showToast(err.message); })
          .then(function () { submitBtn.disabled = false; });
      });
    }
  }

  /* ---------- Загрузка работы (upload.html) ---------- */

  function initDropzone() {
    var zone = qs('#dropzone');
    if (!zone) return;
    var input = qs('#fileInput', zone);
    var selected = qs('#fileSelected');
    var nameEl = qs('#fileSelectedName');
    var removeBtn = qs('#fileSelectedRemove');

    function showFile(file) {
      if (!file) return;
      nameEl.textContent = file.name + ' · ' + (file.size / 1024 / 1024).toFixed(1) + ' МБ';
      selected.classList.add('is-visible');
    }

    zone.addEventListener('click', function (e) {
      if (e.target === removeBtn) return;
      input.click();
    });
    zone.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
    });
    input.addEventListener('change', function () {
      if (input.files && input.files[0]) showFile(input.files[0]);
    });
    ['dragover', 'dragenter'].forEach(function (evt) {
      zone.addEventListener(evt, function (e) { e.preventDefault(); zone.classList.add('is-dragover'); });
    });
    ['dragleave', 'dragend'].forEach(function (evt) {
      zone.addEventListener(evt, function () { zone.classList.remove('is-dragover'); });
    });
    zone.addEventListener('drop', function (e) {
      e.preventDefault();
      zone.classList.remove('is-dragover');
      var files = e.dataTransfer && e.dataTransfer.files;
      if (files && files[0]) { input.files = files; showFile(files[0]); }
    });
    if (removeBtn) {
      removeBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        input.value = '';
        selected.classList.remove('is-visible');
      });
    }
  }

  function initUploadPage() {
    var form = qs('#uploadForm');
    if (!form) return;
    if (!requireAuthOrRedirect()) return;

    api('/api/meta').then(function (meta) {
      fillSelectOptions(qs('#workCourse', form), meta.courses, null);
      fillSelectOptions(qs('#workSpecialty', form), meta.specialties, null);
      var datalist = qs('#subjectList');
      if (datalist) {
        datalist.innerHTML = meta.subjects.map(function (s) {
          return '<option value="' + escapeHtml(s) + '">';
        }).join('');
      }
    }).catch(function () { /* необязательно для работы формы */ });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var titleInput = qs('#workTitle', form);
      var fileInput = qs('#fileInput', form);

      if (!titleInput.value.trim()) { titleInput.focus(); showToast('Укажите название работы'); return; }
      if (!fileInput.files.length) { showToast('Прикрепите файл работы'); return; }

      var submitBtn = qs('button[type=submit]', form);
      submitBtn.disabled = true;

      var formData = new FormData(form);
      api('/api/works', { method: 'POST', body: formData })
        .then(function (created) {
          showToast('Работа опубликована!');
          window.location.href = 'work.html?id=' + encodeURIComponent(created.id);
        })
        .catch(function (err) {
          showToast(err.message);
          submitBtn.disabled = false;
        });
    });
  }

  /* ---------- Вход / регистрация (login.html) ---------- */

  function initAuthTabs() {
    var tabs = qsa('.tab');
    if (!tabs.length) return;

    if (isLoggedIn()) {
      // Уже вошли — незачем показывать форму входа
      window.location.href = 'index.html';
      return;
    }

    var forms = { login: qs('#loginForm'), register: qs('#registerForm') };

    function activate(name) {
      tabs.forEach(function (t) { t.classList.toggle('is-active', t.dataset.tab === name); });
      Object.keys(forms).forEach(function (key) {
        if (forms[key]) forms[key].hidden = key !== name;
      });
    }

    tabs.forEach(function (t) { t.addEventListener('click', function () { activate(t.dataset.tab); }); });
    qsa('[data-switch-tab]').forEach(function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); activate(el.getAttribute('data-switch-tab')); });
    });

    if (forms.login) {
      forms.login.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = qs('button[type=submit]', forms.login);
        btn.disabled = true;
        api('/api/auth/login', {
          method: 'POST',
          body: { email: qs('#loginEmail').value, password: qs('#loginPassword').value }
        }).then(function (res) {
          setAuth(res.token, res.user);
          redirectAfterAuth();
        }).catch(function (err) {
          showToast(err.message);
          btn.disabled = false;
        });
      });
    }

    if (forms.register) {
      forms.register.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = qs('button[type=submit]', forms.register);
        btn.disabled = true;
        api('/api/auth/register', {
          method: 'POST',
          body: {
            name: qs('#registerName').value,
            email: qs('#registerEmail').value,
            password: qs('#registerPassword').value,
            course: qs('#registerCourse').value,
            specialty: qs('#registerSpecialty').value
          }
        }).then(function (res) {
          setAuth(res.token, res.user);
          redirectAfterAuth();
        }).catch(function (err) {
          showToast(err.message);
          btn.disabled = false;
        });
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNavToggle();
    initHeaderAuth();
    initFeedPage();
    initWorkPage();
    initDropzone();
    initUploadPage();
    initProfilePage();
    initAuthTabs();
  });
})();
