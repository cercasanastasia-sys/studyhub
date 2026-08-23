const express = require('express');

const { data } = require('../db');
const { publicUser, workSummary } = require('../helpers');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

function commentsCountFor(workId) {
  return data.comments.filter((c) => c.workId === workId).length;
}

router.get('/', requireAuth, (req, res) => {
  const worksCount = data.works.filter((w) => w.authorId === req.user.id).length;
  const commentsLeft = data.comments.filter((c) => c.authorId === req.user.id).length;

  res.json({
    user: publicUser(req.user),
    stats: { worksCount, commentsLeft }
  });
});

router.get('/works', requireAuth, (req, res) => {
  const list = data.works
    .filter((w) => w.authorId === req.user.id)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((w) => workSummary(w, req.user, commentsCountFor(w.id)));

  res.json(list);
});

module.exports = router;
