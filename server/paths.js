/**
 * Куда сохранять данные и загруженные файлы.
 *
 * По умолчанию — папки рядом с кодом (server/data, server/uploads),
 * это удобно для локального запуска. На хостинге с постоянным диском
 * (например, Render Disk) диск монтируется в одну точку — тогда
 * задайте переменные окружения DATA_DIR и UPLOAD_DIR так, чтобы обе
 * указывали на подпапки внутри этого смонтированного диска, например:
 *   DATA_DIR=/var/data/db
 *   UPLOAD_DIR=/var/data/uploads
 * Тогда и база данных, и файлы будут на постоянном диске и переживут
 * любой передеплой.
 */

const path = require('path');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(__dirname, 'uploads');

module.exports = { DATA_DIR, UPLOAD_DIR };