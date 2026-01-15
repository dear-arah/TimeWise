import * as SQLite from 'expo-sqlite';

let db;

export function getDb() {
  if (!db) {
    db = SQLite.openDatabaseSync('timewise.db');
  }
  return db;
}

function run(sql, params = []) {
  const database = getDb();
  database.runSync(sql, params);
}

export async function initDb() {
  const database = getDb();

  database.execSync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT
    );

    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      priority INTEGER NOT NULL DEFAULT 2,
      createdAt TEXT NOT NULL,
      dueAt TEXT,
      color TEXT,
      category TEXT NOT NULL DEFAULT 'personal',
      status TEXT NOT NULL DEFAULT 'active',
      completedAt TEXT,
      totalFocusMs INTEGER NOT NULL DEFAULT 0,
      notificationId TEXT
    );

    CREATE TABLE IF NOT EXISTS focus_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      taskId INTEGER NOT NULL,
      startAt TEXT NOT NULL,
      endAt TEXT,
      durationMs INTEGER,
      dateKey TEXT NOT NULL,
      FOREIGN KEY(taskId) REFERENCES tasks(id)
    );
  `);

  // Lightweight indexes
  database.execSync(`
    CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
    CREATE INDEX IF NOT EXISTS idx_tasks_dueAt ON tasks(dueAt);
    CREATE INDEX IF NOT EXISTS idx_sessions_dateKey ON focus_sessions(dateKey);
    CREATE INDEX IF NOT EXISTS idx_sessions_taskId ON focus_sessions(taskId);
  `);
}

export async function all(sql, params = []) {
  const database = getDb();
  return database.getAllSync(sql, params);
}

export async function get(sql, params = []) {
  const database = getDb();
  return database.getFirstSync(sql, params);
}

export async function exec(sql, params = []) {
  const database = getDb();
  return database.runSync(sql, params);
}
