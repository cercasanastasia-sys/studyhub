/**
 * Секрет для подписи JWT-токенов.
 *
 * Можно задать вручную через переменную окружения JWT_SECRET (так и
 * стоит сделать при настоящем деплое). Если её нет — при первом
 * запуске генерируется случайный секрет и сохраняется в
 * server/data/secret.txt, чтобы он не менялся между перезапусками
 * (иначе все выданные токены сразу же становились бы недействительными).
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, 'data');
const SECRET_FILE = path.join(DATA_DIR, 'secret.txt');

function loadOrCreateSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;

  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

  try {
    const existing = fs.readFileSync(SECRET_FILE, 'utf8').trim();
    if (existing) return existing;
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }

  const generated = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(SECRET_FILE, generated, 'utf8');
  return generated;
}

module.exports = loadOrCreateSecret();
