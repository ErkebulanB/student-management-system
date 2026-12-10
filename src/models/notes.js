const { HttpError } = require('../errors');
const { idOf, requiredText } = require('./students');

function notesModel(db) {
  function get(user, id) {
    const note = db.prepare('SELECT * FROM study_notes WHERE id = ?').get(idOf(id));
    if (!note) throw new HttpError(404, 'Жазба табылмады.');
    if (user.role !== 'admin' && note.userId !== user.id) throw new HttpError(403, 'Бұл жазба басқа пайдаланушыға тиесілі.');
    return note;
  }

  function values(input = {}) {
    return [requiredText(input.title, 'Тақырып', 150), requiredText(input.content, 'Мәтін', 5000)];
  }

  return {
    list(user) {
      if (user.role === 'admin') return db.prepare('SELECT * FROM study_notes ORDER BY id DESC').all();
      return db.prepare('SELECT * FROM study_notes WHERE userId = ? ORDER BY id DESC').all(user.id);
    },
    get,
    create(user, input) {
      const result = db.prepare('INSERT INTO study_notes (userId, title, content) VALUES (?, ?, ?)').run(user.id, ...values(input));
      return get(user, result.lastInsertRowid);
    },
    update(user, id, input) {
      const note = get(user, id);
      db.prepare('UPDATE study_notes SET title = ?, content = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?').run(...values(input), note.id);
      return get(user, note.id);
    },
    remove(user, id) {
      db.prepare('DELETE FROM study_notes WHERE id = ?').run(get(user, id).id);
    }
  };
}
module.exports = { notesModel };
