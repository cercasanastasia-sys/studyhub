/**
 * Общие мелкие утилиты: сериализация данных для ответов API
 * (чтобы, например, никогда случайно не отдать хэш пароля наружу)
 * и пара вспомогательных функций.
 */

function initial(name) {
  return (name || '?').trim().charAt(0).toUpperCase();
}

function publicUser(user) {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    course: user.course,
    specialty: user.specialty,
    initial: initial(user.name),
    createdAt: user.createdAt
  };
}

function workSummary(work, author, commentsCount) {
  return {
    id: work.id,
    title: work.title,
    subject: work.subject,
    course: work.course,
    specialty: work.specialty,
    fileExt: work.fileExt,
    fileSize: work.fileSize,
    authorId: work.authorId,
    authorName: author ? author.name : 'Неизвестный автор',
    authorInitial: author ? initial(author.name) : '?',
    commentsCount: commentsCount || 0,
    createdAt: work.createdAt
  };
}

function workDetail(work, author, commentsCount) {
  return Object.assign(workSummary(work, author, commentsCount), {
    description: work.description,
    originalName: work.originalName,
    // нужен фронтенду только на странице работы — чтобы показать
    // изображение инлайн через /uploads/<fileName>
    fileName: work.fileName
  });
}

function commentPublic(comment, author) {
  return {
    id: comment.id,
    workId: comment.workId,
    text: comment.text,
    authorId: comment.authorId,
    authorName: author ? author.name : 'Неизвестный пользователь',
    authorInitial: author ? initial(author.name) : '?',
    createdAt: comment.createdAt
  };
}

function isNonEmptyString(v) {
  return typeof v === 'string' && v.trim().length > 0;
}

module.exports = { initial, publicUser, workSummary, workDetail, commentPublic, isNonEmptyString };
