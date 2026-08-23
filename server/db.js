/**
 * Простое файловое хранилище данных StudyHub.
 *
 * Никакого native-модуля (sqlite и т.п.) — всё лежит в одном JSON-файле
 * server/data/db.json. Для масштаба "группа/факультет" этого достаточно,
 * а при желании перейти на настоящую БД (Postgres/MySQL) позже — вся
 * работа с данными идёт через этот файл, поэтому переписать нужно
 * только его.
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function defaultData() {
  return { users: [], works: [], comments: [] };
}

function persist(data) {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmpFile = DB_FILE + '.tmp';
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

function load() {
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') {
      const data = defaultData();
      persist(data);
      return data;
    }
    throw err;
  }
}

// Данные читаются один раз при старте сервера и дальше живут в памяти —
// это быстро и достаточно для одного процесса. save() перезаписывает
// файл целиком после каждого изменения, так что данные переживают
// перезапуск сервера.
const data = load();

function save() {
  persist(data);
}

module.exports = { data, save };
