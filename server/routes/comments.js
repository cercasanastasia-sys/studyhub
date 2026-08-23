const express = require('express');
const crypto = require('crypto');

const { data, save } = require('../db');
const { commentPublic, isNonEmptyString } = require('../helpers');
const { requireAuth } = require('../middleware/auth');

// mergeParams — чтобы видеть :workId из родительского пути, которым
// этот роутер подключается в server.js
const router = express.Router({ mergeParams: true });

function authorFor(comment) {
  return data.users.find((u) => u.id === comment.authorId);
}

router.get('/', (req, res) => {
  const work = data.works.find((w) => w.id === req.params.workId);
  if (!work) return res.status(404).json({ error: 'Работа не найдена' });

  const list = data.comments
    .filter((c) => c.workId === work.id)
    .sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1))
    .map((c) => commentPublic(c, authorFor(c)));

  res.json(list);
});

router.post('/', requireAuth, (req, res) => {
  const work = data.works.find((w) => w.id === req.params.workId);
  if (!work) return res.status(404).json({ error: 'Работа не найдена' });

  const { text } = req.body || {};
  if (!isNonEmptyString(text)) {
    return res.status(400).json({ error: 'Комментарий не может быть пустым' });
  }

  const comment = {
    id: crypto.randomUUID(),
    workId: work.id,
    authorId: req.user.id,
    text: text.trim(),
    createdAt: new Date().toISOString()
  };

  data.comments.push(comment);
  save();

  res.status(201).json(commentPublic(comment, req.user));
});

module.exports = router;
