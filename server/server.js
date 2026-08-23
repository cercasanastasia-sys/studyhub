const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const worksRoutes = require('./routes/works');
const commentsRoutes = require('./routes/comments');
const meRoutes = require('./routes/me');
const metaRoutes = require('./routes/meta');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const UPLOAD_DIR = path.join(__dirname, 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();

app.use(cors());
app.use(express.json());

// --- API ---
app.use('/api/auth', authRoutes);
app.use('/api/works', worksRoutes);
// mergeParams в commentsRoutes читает :workId из этого пути
app.use('/api/works/:workId/comments', commentsRoutes);
app.use('/api/me', meRoutes);
app.use('/api/meta', metaRoutes);

// --- Загруженные файлы (лабы, проекты и т.п.) ---
app.use('/uploads', express.static(UPLOAD_DIR));

// --- Фронтенд (public/) — только он, НЕ server/, чтобы наружу
// никогда не утекли db.json или secret.txt ---
app.use(express.static(PUBLIC_DIR));

// Единый обработчик ошибок — чтобы сбой в роуте не ронял процесс,
// а возвращал понятный JSON-ответ
app.use((err, req, res, next) => {
  console.error(err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => {
  console.log(`StudyHub запущен: http://localhost:${PORT}`);
});
