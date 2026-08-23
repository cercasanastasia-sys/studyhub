const path = require('path');
const crypto = require('crypto');
const express = require('express');
const multer = require('multer');

const { data, save } = require('../db');
const { workSummary, workDetail, isNonEmptyString } = require('../helpers');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 МБ — как заявлено в форме загрузки
const ALLOWED_EXTENSIONS = new Set([
  '.pdf', '.doc', '.docx', '.ppt', '.pptx', '.xls', '.xlsx',
  '.zip', '.rar', '.7z', '.txt', '.odt',
  '.png', '.jpg', '.jpeg', '.gif'
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, crypto.randomUUID() + ext);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.has(ext)) {
      return cb(new Error('UNSUPPORTED_FILE_TYPE'));
    }
    cb(null, true);
  }
});

function commentsCountFor(workId) {
  return data.comments.filter((c) => c.workId === workId).length;
}

function authorFor(work) {
  return data.users.find((u) => u.id === work.authorId);
}

// GET /api/works — лента с поиском/фильтрами/сортировкой
router.get('/', (req, res) => {
  const { course, specialty, subject, q, sort } = req.query;
  const query = isNonEmptyString(q) ? q.trim().toLowerCase() : '';

  let list = data.works.filter((w) => {
    if (course && w.course !== course) return false;
    if (specialty && w.specialty !== specialty) return false;
    if (subject && w.subject !== subject) return false;
    if (query) {
      const author = authorFor(w);
      const haystack = (w.title + ' ' + w.subject + ' ' + (author ? author.name : '')).toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  list = list.map((w) => ({ work: w, commentsCount: commentsCountFor(w.id) }));

  list.sort((a, b) => {
    if (sort === 'oldest') return a.work.createdAt < b.work.createdAt ? -1 : 1;
    if (sort === 'comments') return b.commentsCount - a.commentsCount;
    return a.work.createdAt < b.work.createdAt ? 1 : -1; // newest по умолчанию
  });

  res.json(list.map(({ work, commentsCount }) => workSummary(work, authorFor(work), commentsCount)));
});

// GET /api/works/:id — одна работа
router.get('/:id', (req, res) => {
  const work = data.works.find((w) => w.id === req.params.id);
  if (!work) return res.status(404).json({ error: 'Работа не найдена' });
  res.json(workDetail(work, authorFor(work), commentsCountFor(work.id)));
});

// GET /api/works/:id/download — скачать файл работы
router.get('/:id/download', (req, res) => {
  const work = data.works.find((w) => w.id === req.params.id);
  if (!work) return res.status(404).json({ error: 'Работа не найдена' });
  const filePath = path.join(UPLOAD_DIR, work.fileName);
  res.download(filePath, work.originalName, (err) => {
    if (err && !res.headersSent) res.status(404).json({ error: 'Файл не найден на сервере' });
  });
});

// POST /api/works — загрузить новую работу (нужна авторизация)
router.post('/', requireAuth, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'Файл больше 50 МБ' });
      }
      return res.status(400).json({ error: 'Не удалось загрузить файл' });
    }
    if (err) {
      return res.status(400).json({ error: 'Неподдерживаемый тип файла' });
    }

    const { title, description, course, specialty, subject } = req.body || {};
    if (!isNonEmptyString(title) || !isNonEmptyString(course) || !isNonEmptyString(specialty) || !isNonEmptyString(subject)) {
      return res.status(400).json({ error: 'Заполните название, курс, специальность и предмет' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Прикрепите файл работы' });
    }

    const work = {
      id: crypto.randomUUID(),
      title: title.trim(),
      description: isNonEmptyString(description) ? description.trim() : '',
      course: course.trim(),
      specialty: specialty.trim(),
      subject: subject.trim(),
      fileName: req.file.filename,
      originalName: req.file.originalname,
      fileExt: path.extname(req.file.originalname).replace('.', '').toUpperCase(),
      fileSize: req.file.size,
      authorId: req.user.id,
      createdAt: new Date().toISOString()
    };

    data.works.push(work);
    save();

    res.status(201).json(workDetail(work, req.user, 0));
  });
});

module.exports = router;
