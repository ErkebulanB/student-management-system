const { DatabaseSync } = require('node:sqlite');
const { mkdirSync } = require('node:fs');
const { dirname } = require('node:path');

function openDatabase(path) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  try {
    db.exec(`
      PRAGMA foreign_keys = ON;
      PRAGMA busy_timeout = 5000;
      BEGIN IMMEDIATE;
      CREATE TABLE IF NOT EXISTS groups (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, program TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY, firstName TEXT NOT NULL, lastName TEXT NOT NULL,
        email TEXT NOT NULL COLLATE NOCASE UNIQUE, studentNumber TEXT NOT NULL UNIQUE,
        birthDate TEXT NOT NULL, enrollmentYear INTEGER NOT NULL CHECK(enrollmentYear BETWEEN 1900 AND 2100),
        status TEXT NOT NULL CHECK(status IN ('active','graduated','leave')),
        groupId INTEGER NOT NULL REFERENCES groups(id) ON DELETE RESTRICT
      );
      CREATE TABLE IF NOT EXISTS student_profiles (
        studentId INTEGER PRIMARY KEY REFERENCES students(id) ON DELETE CASCADE,
        city TEXT NOT NULL, biography TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS subjects (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, credits INTEGER NOT NULL CHECK(credits BETWEEN 1 AND 30)
      );
      CREATE TABLE IF NOT EXISTS grades (
        id INTEGER PRIMARY KEY, studentId INTEGER NOT NULL REFERENCES students(id) ON DELETE CASCADE,
        subjectId INTEGER NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
        score INTEGER NOT NULL CHECK(score BETWEEN 0 AND 100), UNIQUE(studentId, subjectId)
      );
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL COLLATE NOCASE UNIQUE,
        passwordHash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin'))
      );
      CREATE TABLE IF NOT EXISTS study_notes (
        id INTEGER PRIMARY KEY, userId INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title TEXT NOT NULL, content TEXT NOT NULL,
        createdAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updatedAt TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS notes_by_user ON study_notes(userId);
      CREATE TABLE IF NOT EXISTS app_metadata (key TEXT PRIMARY KEY);
    `);
    if (db.prepare("INSERT OR IGNORE INTO app_metadata VALUES ('demo-data-v1')").run().changes) {
      db.exec(`
        INSERT INTO groups VALUES (1,'IT-2401','Ақпараттық жүйелер'),(2,'CS-2402','Компьютерлік ғылымдар');
        INSERT INTO students VALUES
          (1,'Аружан','Сейітова','aruzhan@example.test','ST-001','2005-04-14',2024,'active',1),
          (2,'Данияр','Әбілов','daniyar@example.test','ST-002','2006-02-20',2024,'active',2),
          (3,'Айша','Нұрлан','aisha@example.test','ST-003','2005-11-09',2024,'leave',1);
        INSERT INTO student_profiles VALUES (1,'Алматы','Веб-қосымшаларды әзірлеуге қызығады.');
        INSERT INTO subjects (id,name,credits) VALUES (1,'Веб-сервистерді әзірлеу',5),(2,'Дерекқорлар',4);
        INSERT INTO grades VALUES (1,1,1,95),(2,1,2,91),(3,2,1,88);
      `);
    }
    db.exec(`
      CREATE TABLE IF NOT EXISTS teachers (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL,
        email TEXT NOT NULL COLLATE NOCASE UNIQUE
      );
    `);
    if (!db.prepare('PRAGMA table_info(subjects)').all().some(column => column.name === 'teacherId')) {
      db.exec('ALTER TABLE subjects ADD COLUMN teacherId INTEGER REFERENCES teachers(id) ON DELETE SET NULL');
    }
    db.exec('COMMIT');
    return db;
  } catch (error) {
    db.close();
    throw error;
  }
}
module.exports = { openDatabase };
