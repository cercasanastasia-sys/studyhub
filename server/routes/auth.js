const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = require('../secret');
const { data, save } = require('../db');
const { publicUser, isNonEmptyString } = require('../helpers');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();
const TOKEN_TTL = '30d';

function signToken(user) {
  return jwt.sign({ sub: user.id }, JWT_SECRET, { expiresIn: TOKEN_TTL });
}

router.post('/register', (req, res) => {
  const { name, email, password, course, specialty } = req.body || {};

  if (!isNonEmptyString(name) || !isNonEmptyString(email) || !isNonEmptyString(password)) {
    return res.status(400).json({ error: 'Заполните имя, email и пароль' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Пароль должен быть не короче 6 символов' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (data.users.some((u) => u.email === normalizedEmail)) {
    return res.status(409).json({ error: 'Пользователь с таким email уже зарегистрирован' });
  }

  const user = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    passwordHash: bcrypt.hashSync(password, 10),
    course: isNonEmptyString(course) ? course.trim() : '1 курс',
    specialty: isNonEmptyString(specialty) ? specialty.trim() : 'Информатика',
    createdAt: new Date().toISOString()
  };

  data.users.push(user);
  save();

  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
    return res.status(400).json({ error: 'Введите email и пароль' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = data.users.find((u) => u.email === normalizedEmail);
  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Неверный email или пароль' });
  }

  res.json({ token: signToken(user), user: publicUser(user) });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

module.exports = router;
