const { HttpError } = require('../errors');

const fields = ['firstName', 'lastName', 'email', 'studentNumber', 'birthDate', 'enrollmentYear', 'status', 'groupId'];
const select = 'SELECT students.*, groups.name AS groupName FROM students JOIN groups ON groups.id = students.groupId';
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function idOf(value) {
  const id = Number(value);
  if (!/^[1-9]\d*$/.test(String(value)) || !Number.isSafeInteger(id)) {
    throw new HttpError(400, 'Идентификатор оң бүтін сан болуы керек.');
  }
  return id;
}

function requiredText(value, label, max = 120) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) {
    throw new HttpError(422, label + ' өрісін толтырыңыз (ең көбі ' + max + ' таңба).');
  }
  return value.trim();
}

function emailOf(value) {
  const email = requiredText(value, 'Электрондық пошта', 254).toLowerCase();
  if (!emailPattern.test(email)) throw new HttpError(422, 'Электрондық пошта мекенжайы жарамсыз.');
  return email;
}

function studentsModel(db) {
  function get(id) {
    const student = db.prepare(select + ' WHERE students.id = ?').get(idOf(id));
    if (!student) throw new HttpError(404, 'Студент табылмады.');
    return {
      ...student,
      profile: db.prepare('SELECT city, biography FROM student_profiles WHERE studentId = ?').get(student.id) ?? null,
      grades: db.prepare('SELECT grades.*, subjects.credits, subjects.name AS subjectName FROM grades JOIN subjects ON subjects.id = grades.subjectId WHERE studentId = ? ORDER BY grades.id').all(student.id)
    };
  }

  function values(input = {}) {
    const birthDate = requiredText(input.birthDate, 'Туған күні', 10);
    const date = new Date(birthDate);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || !Number.isFinite(Number(date)) ||
        date.toISOString().slice(0, 10) !== birthDate || date > new Date()) {
      throw new HttpError(422, 'Туған күні жарамсыз.');
    }
    const enrollmentYear = Number(input.enrollmentYear);
    const groupId = Number(input.groupId);
    if (!Number.isInteger(enrollmentYear) || enrollmentYear < 1900 || enrollmentYear > 2100) {
      throw new HttpError(422, 'Қабылданған жыл 1900–2100 аралығында болуы керек.');
    }
    if (!Number.isSafeInteger(groupId) || !db.prepare('SELECT id FROM groups WHERE id = ?').get(groupId)) {
      throw new HttpError(422, 'Бар оқу тобын таңдаңыз.');
    }
    if (!['active', 'graduated', 'leave'].includes(input.status)) throw new HttpError(422, 'Оқу мәртебесі жарамсыз.');
    return [
      requiredText(input.firstName, 'Аты'), requiredText(input.lastName, 'Тегі'), emailOf(input.email),
      requiredText(input.studentNumber, 'Студент нөмірі', 40), birthDate, enrollmentYear, input.status, groupId
    ];
  }

  return {
    list: () => db.prepare(select + ' ORDER BY lastName, firstName, students.id').all(),
    get,
    create(input) {
      const result = db.prepare('INSERT INTO students (' + fields.join(', ') + ') VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(...values(input));
      return get(result.lastInsertRowid);
    },
    update(id, input) {
      const student = get(id);
      db.prepare('UPDATE students SET ' + fields.map(field => field + ' = ?').join(', ') + ' WHERE id = ?').run(...values(input), student.id);
      return get(student.id);
    },
    remove(id) {
      if (!db.prepare('DELETE FROM students WHERE id = ?').run(idOf(id)).changes) {
        throw new HttpError(404, 'Студент табылмады.');
      }
    }
  };
}

module.exports = { studentsModel, fields, idOf, requiredText, emailOf };
