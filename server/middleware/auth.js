const jwt = require('jsonwebtoken');
const JWT_SECRET = require('../secret');
const { data } = require('../db');

/** Достаёт токен из заголовка Authorization: Bearer <token> */
function getToken(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme === 'Bearer' && token) return token;
  return null;
}

/** Требует авторизации — если токена нет или он невалиден, отвечает 401 */
function requireAuth(req, res, next) {
  const token = getToken(req);
  if (!token) return res.status(401).json({ error: 'Требуется авторизация' });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = data.users.find((u) => u.id === payload.sub);
    if (!user) return res.status(401).json({ error: 'Пользователь не найден' });
    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Недействительный или истёкший токен' });
  }
}

/** Не требует авторизации, но если токен есть и валиден — подставляет req.user */
function optionalAuth(req, res, next) {
  const token = getToken(req);
  if (!token) return next();
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = data.users.find((u) => u.id === payload.sub) || null;
  } catch (err) {
    req.user = null;
  }
  next();
}

module.exports = { requireAuth, optionalAuth };
