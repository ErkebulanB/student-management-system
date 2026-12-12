const { idOf } = require('../models/students');

function course(year, today = new Date()) {
  return Math.max(1, today.getFullYear() - year + (today.getMonth() >= 8 ? 1 : 0));
}

function selection(rows, query = {}) {
  const term = String(query.q ?? '').trim().toLocaleLowerCase('kk');
  const group = query.group ? idOf(query.group) : null;
  const level = query.course ? idOf(query.course) : null;
  const result = rows.filter(row =>
    (!group || row.groupId === group) && (!level || course(row.enrollmentYear) === level) &&
    [row.lastName + ' ' + row.firstName, row.firstName + ' ' + row.lastName, row.email, row.studentNumber]
      .some(value => value.toLocaleLowerCase('kk').includes(term)));
  if (query.sort === 'recent') return result.sort((a, b) => b.id - a.id);
  if (query.sort === 'course') return result.sort((a, b) => course(a.enrollmentYear) - course(b.enrollmentYear));
  return result.sort((a, b) => (a.lastName + a.firstName).localeCompare(b.lastName + b.firstName, 'kk'));
}

function gpa(grades) {
  const scale = [[95,4],[90,3.67],[85,3.33],[80,3],[75,2.67],[70,2.33],[65,2],[60,1.67],[55,1.33],[50,1],[0,0]];
  let points = 0, credits = 0;
  for (const grade of grades) {
    points += scale.find(([min]) => grade.score >= min)[1] * grade.credits;
    credits += grade.credits;
  }
  return credits ? points / credits : null;
}

function dashboard(db) {
  const groups = db.prepare(`SELECT g.id, g.name, count(s.id) AS total FROM groups g
    LEFT JOIN students s ON s.groupId=g.id GROUP BY g.id ORDER BY total DESC, g.name`).all();
  const grades = db.prepare('SELECT studentId,score,credits FROM grades JOIN subjects ON subjects.id=subjectId').all();
  const averages = Object.values(Object.groupBy(grades, row => row.studentId)).map(gpa);
  const mean = averages.length ? (averages.reduce((sum, value) => sum + value, 0) / averages.length).toFixed(2) : '—';
  const bands = [[90,100],[75,89],[50,74],[0,49]].map(([min,max]) => ({
    name: min + '–' + max, total: grades.filter(row => row.score >= min && row.score <= max).length
  }));
  const counts = {
    students: groups.reduce((sum, row) => sum + row.total, 0),
    groups: groups.length,
    teachers: db.prepare('SELECT count(*) AS n FROM teachers').get().n,
    subjects: db.prepare('SELECT count(*) AS n FROM subjects').get().n,
    grades: mean
  };
  const recent = db.prepare(`SELECT s.*, g.name AS groupName FROM students s
    JOIN groups g ON g.id=s.groupId ORDER BY s.id DESC LIMIT 5`).all();
  return { groups, bands, counts, recent, graded: averages.length };
}

module.exports = { course, selection, gpa, dashboard };
