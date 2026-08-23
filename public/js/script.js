/* =========================================================
   StudyHub — общая логика фронтенда
   Без бэкенда: все данные хранятся в этом файле,
   формы работают только на стороне браузера (демо-режим).
   ========================================================= */

(function () {
  'use strict';

  var CURRENT_USER = { name: 'Анна Северина', initial: 'А', color: 'oklch(72% 0.19 296)' };

  var WORKS = [
    { id: 1, title: 'Лабораторная работа №4: Анализ алгоритмов сортировки', subject: 'Алгоритмы', course: '2 курс', specialty: 'Информатика', fileExt: 'PDF', fileColor: 'oklch(64% 0.15 25)', authorName: 'Илья Ковалёв', authorInitial: 'И', authorColor: 'oklch(72% 0.19 296)', comments: 4, date: '2026-08-14' },
    { id: 2, title: 'Курсовой проект: Мобильное приложение для учёта расходов', subject: 'Разработка ПО', course: '3 курс', specialty: 'Информатика', fileExt: 'ZIP', fileColor: 'oklch(70% 0.13 80)', authorName: 'Мария Осипова', authorInitial: 'М', authorColor: 'oklch(70% 0.15 200)', comments: 12, date: '2026-08-12' },
    { id: 3, title: 'Отчёт по лабораторной: Электрические цепи переменного тока', subject: 'Электротехника', course: '1 курс', specialty: 'Инженерия', fileExt: 'PDF', fileColor: 'oklch(64% 0.15 25)', authorName: 'Артём Быков', authorInitial: 'А', authorColor: 'oklch(70% 0.15 60)', comments: 2, date: '2026-08-10' },
    { id: 4, title: 'Дипломный проект: Нейросеть для распознавания рукописного текста', subject: 'Машинное обучение', course: '4 курс', specialty: 'Информатика', fileExt: 'DOCX', fileColor: 'oklch(62% 0.13 250)', authorName: 'Дарья Лунёва', authorInitial: 'Д', authorColor: 'oklch(70% 0.15 340)', comments: 27, date: '2026-08-09' },
    { id: 5, title: 'Конспект лекций: Теория вероятностей и математическая статистика', subject: 'Матстатистика', course: '2 курс', specialty: 'Информатика', fileExt: 'PDF', fileColor: 'oklch(64% 0.15 25)', authorName: 'Никита Орлов', authorInitial: 'Н', authorColor: 'oklch(70% 0.15 150)', comments: 6, date: '2026-08-07' },
    { id: 6, title: 'Лабораторная №2: Проектирование реляционной базы данных', subject: 'Базы данных', course: '3 курс', specialty: 'Информатика', fileExt: 'DOCX', fileColor: 'oklch(62% 0.13 250)', authorName: 'Илья Ковалёв', authorInitial: 'И', authorColor: 'oklch(72% 0.19 296)', comments: 9, date: '2026-08-05' },
    { id: 7, title: 'Курсовая работа: Экономическое обоснование инвестпроекта', subject: 'Экономика предприятия', course: '3 курс', specialty: 'Экономика', fileExt: 'PDF', fileColor: 'oklch(64% 0.15 25)', authorName: 'Мария Осипова', authorInitial: 'М', authorColor: 'oklch(70% 0.15 200)', comments: 3, date: '2026-08-03' },
    { id: 8, title: 'Проект: Дизайн-система для университетского портала', subject: 'UX/UI дизайн', course: '2 курс', specialty: 'Дизайн', fileExt: 'PNG', fileColor: 'oklch(65% 0.13 150)', authorName: 'Артём Быков', authorInitial: 'А', authorColor: 'oklch(70% 0.15 60)', comments: 15, date: '2026-08-01' },
    { id: 9, title: 'Лабораторная №7: Исследование прочности сварных соединений', subject: 'Материаловедение', course: '1 курс', specialty: 'Инженерия', fileExt: 'PDF', fileColor: 'oklch(64% 0.15 25)', authorName: 'Дарья Лунёва', authorInitial: 'Д', authorColor: 'oklch(70% 0.15 340)', comments: 1, date: '2026-07-29' },
    { id: 10, title: 'Конспект: Основы объектно-ориентированного программирования', subject: 'ООП', course: '1 курс', specialty: 'Информатика', fileExt: 'PDF', fileColor: 'oklch(64% 0.15 25)', authorName: 'Анна Северина', authorInitial: 'А', authorColor: 'oklch(72% 0.19 296)', comments: 2, date: '2026-07-26' },
    { id: 11, title: 'Проект: Telegram-бот для учёта учебных дедлайнов', subject: 'Разработка ПО', course: '2 курс', specialty: 'Информатика', fileExt: 'ZIP', fileColor: 'oklch(70% 0.13 80)', authorName: 'Анна Северина', authorInitial: 'А', authorColor: 'oklch(72% 0.19 296)', comments: 11, date: '2026-07-22' },
    { id: 12, title: 'Лабораторная №5: Реализация связного списка на C++', subject: 'Структуры данных', course: '2 курс', specialty: 'Информатика', fileExt: 'DOCX', fileColor: 'oklch(62% 0.13 250)', authorName: 'Анна Северина', authorInitial: 'А', authorColor: 'oklch(72% 0.19 296)', comments: 5, date: '2026-07-18' },
    { id: 13, title: 'Реферат: История развития операционных систем', subject: 'Информационные технологии', course: '1 курс', specialty: 'Информатика', fileExt: 'PDF', fileColor: 'oklch(64% 0.15 25)', authorName: 'Анна Северина', authorInitial: 'А', authorColor: 'oklch(72% 0.19 296)', comments: 0, date: '2026-07-12' }
  ];

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function formatDate(iso) {
    var d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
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
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 3000);
  }

  /* ---------- Карточка работы ---------- */

  function workCardHtml(w) {
    return (
      '<a class="work-card" href="work.html?id=' + w.id + '">' +
        '<div class="work-card__thumb">' +
          '<div class="file-badge">' +
            '<span class="file-badge__dot" style="background:' + w.fileColor + '"></span>' +
            '<span class="mono">' + w.fileExt + '</span>' +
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
              '<span class="avatar" style="background:' + w.authorColor + '">' + w.authorInitial + '</span>' +
              '<span>' + escapeHtml(w.authorName) + '</span>' +
            '</div>' +
            '<div class="work-card__comments">' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M21 11.5C21 16.19 16.97 20 12 20C10.9 20 9.85 19.82 8.88 19.5L4 21L5.5 16.8C4.55 15.4 4 13.75 4 12C4 7.31 8.03 3.5 13 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 3.5V8.5M14.5 6H19.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' +
              '<span>' + w.comments + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</a>'
    );
  }

  function renderGrid(grid, list) {
    if (!list.length) {
      grid.innerHTML = '<div class="empty-state">Ничего не найдено — попробуйте изменить фильтры или запрос.</div>';
      return;
    }
    grid.innerHTML = list.map(workCardHtml).join('');
  }

  function fillSelectOptions(select, values, allLabel) {
    var current = select.value;
    select.innerHTML = '<option value="">' + allLabel + '</option>' +
      values.map(function (v) { return '<option value="' + escapeHtml(v) + '">' + escapeHtml(v) + '</option>'; }).join('');
    if (values.indexOf(current) !== -1) select.value = current;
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

    var courses = Array.from(new Set(WORKS.map(function (w) { return w.course; }))).sort();
    var specialties = Array.from(new Set(WORKS.map(function (w) { return w.specialty; }))).sort();
    var subjects = Array.from(new Set(WORKS.map(function (w) { return w.subject; }))).sort();

    fillSelectOptions(courseSelect, courses, 'Все курсы');
    fillSelectOptions(specialtySelect, specialties, 'Все специальности');
    fillSelectOptions(subjectSelect, subjects, 'Все предметы');

    function apply() {
      var query = (searchInput.value || '').trim().toLowerCase();
      var course = courseSelect.value;
      var specialty = specialtySelect.value;
      var subject = subjectSelect.value;
      var sort = sortSelect.value;

      var list = WORKS.filter(function (w) {
        if (course && w.course !== course) return false;
        if (specialty && w.specialty !== specialty) return false;
        if (subject && w.subject !== subject) return false;
        if (query) {
          var haystack = (w.title + ' ' + w.authorName + ' ' + w.subject).toLowerCase();
          if (haystack.indexOf(query) === -1) return false;
        }
        return true;
      });

      list.sort(function (a, b) {
        if (sort === 'oldest') return a.date < b.date ? -1 : 1;
        if (sort === 'comments') return b.comments - a.comments;
        return a.date < b.date ? 1 : -1; /* newest (по умолчанию) */
      });

      renderGrid(grid, list);
      if (countLabel) countLabel.textContent = list.length + ' ' + wordForm(list.length, ['работа', 'работы', 'работ']);
    }

    [searchInput, courseSelect, specialtySelect, subjectSelect, sortSelect].forEach(function (el) {
      if (el) el.addEventListener('input', apply);
    });

    apply();
  }

  function wordForm(n, forms) {
    var mod10 = n % 10, mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return forms[0];
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return forms[1];
    return forms[2];
  }

  /* ---------- Личный кабинет (profile.html) ---------- */

  function initProfilePage() {
    var grid = qs('#myWorksGrid');
    if (!grid) return;
    var mine = WORKS.filter(function (w) { return w.authorName === CURRENT_USER.name; });
    renderGrid(grid, mine);
    var worksCountEl = qs('#statWorksCount');
    if (worksCountEl) worksCountEl.textContent = mine.length;
  }

  /* ---------- Страница работы (work.html) ---------- */

  function initWorkPage() {
    var form = qs('#commentForm');
    var list = qs('#commentList');
    var countEl = qs('#discussionCount');
    if (!form || !list) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var textarea = qs('textarea', form);
      var value = (textarea.value || '').trim();
      if (!value) {
        textarea.focus();
        return;
      }
      var item = document.createElement('div');
      item.className = 'comment';
      item.innerHTML =
        '<span class="avatar" style="background:' + CURRENT_USER.color + '">' + CURRENT_USER.initial + '</span>' +
        '<div>' +
          '<div class="comment__head">' +
            '<span class="comment__author">' + escapeHtml(CURRENT_USER.name) + '</span>' +
            '<span class="comment__time mono">только что</span>' +
          '</div>' +
          '<div class="comment__text">' + escapeHtml(value) + '</div>' +
        '</div>';
      list.appendChild(item);
      textarea.value = '';
      if (countEl) countEl.textContent = String(Number(countEl.textContent) + 1);
      item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  /* ---------- Загрузка файла (upload.html) ---------- */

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
      zone.addEventListener(evt, function (e) {
        e.preventDefault();
        zone.classList.add('is-dragover');
      });
    });
    ['dragleave', 'dragend'].forEach(function (evt) {
      zone.addEventListener(evt, function () { zone.classList.remove('is-dragover'); });
    });
    zone.addEventListener('drop', function (e) {
      e.preventDefault();
      zone.classList.remove('is-dragover');
      var files = e.dataTransfer && e.dataTransfer.files;
      if (files && files[0]) {
        input.files = files;
        showFile(files[0]);
      }
    });
    if (removeBtn) {
      removeBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        input.value = '';
        selected.classList.remove('is-visible');
      });
    }
  }

  function initUploadForm() {
    var form = qs('#uploadForm');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var title = qs('#workTitle', form);
      var file = qs('#fileInput', form);
      if (!title.value.trim()) {
        title.focus();
        showToast('Укажите название работы');
        return;
      }
      if (!file.files.length) {
        showToast('Прикрепите файл работы');
        return;
      }
      showToast('Работа опубликована! (демо-режим, без сервера)');
      form.reset();
      var selected = qs('#fileSelected');
      if (selected) selected.classList.remove('is-visible');
    });
  }

  /* ---------- Вход / регистрация (login.html) ---------- */

  function initAuthTabs() {
    var tabs = qsa('.tab');
    if (!tabs.length) return;
    var forms = { login: qs('#loginForm'), register: qs('#registerForm') };

    function activate(name) {
      tabs.forEach(function (t) { t.classList.toggle('is-active', t.dataset.tab === name); });
      Object.keys(forms).forEach(function (key) {
        if (!forms[key]) return;
        forms[key].hidden = key !== name;
      });
    }

    tabs.forEach(function (t) {
      t.addEventListener('click', function () { activate(t.dataset.tab); });
    });
    qsa('[data-switch-tab]').forEach(function (el) {
      el.addEventListener('click', function (e) {
        e.preventDefault();
        activate(el.getAttribute('data-switch-tab'));
      });
    });

    [forms.login, forms.register].forEach(function (form) {
      if (!form) return;
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        showToast('Это демо-форма — авторизация пока не подключена');
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNavToggle();
    initFeedPage();
    initProfilePage();
    initWorkPage();
    initDropzone();
    initUploadForm();
    initAuthTabs();
  });
})();