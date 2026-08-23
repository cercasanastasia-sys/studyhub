const express = require('express');

const { data } = require('../db');

const router = express.Router();

// Базовые списки — чтобы фильтры и форма загрузки не были пустыми
// на только что запущенном сервере без единой работы.
const BASE_COURSES = ['1 курс', '2 курс', '3 курс', '4 курс'];
const BASE_SPECIALTIES = ['Информатика', 'Инженерия', 'Экономика', 'Дизайн'];
const STARTER_SUBJECTS = [
  'Алгоритмы', 'Разработка ПО', 'Базы данных', 'Машинное обучение',
  'Электротехника', 'Экономика предприятия', 'UX/UI дизайн', 'Материаловедение'
];

router.get('/', (req, res) => {
  const specialties = Array.from(new Set([...BASE_SPECIALTIES, ...data.works.map((w) => w.specialty)])).sort();
  const subjects = Array.from(new Set([...STARTER_SUBJECTS, ...data.works.map((w) => w.subject)])).sort();

  res.json({ courses: BASE_COURSES, specialties, subjects });
});

module.exports = router;
