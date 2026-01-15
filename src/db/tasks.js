import dayjs from 'dayjs';
import { all, exec, get } from './index';

export async function listActiveTasks() {
  return all(
    `SELECT * FROM tasks WHERE status='active' ORDER BY 
      CASE WHEN dueAt IS NULL THEN 1 ELSE 0 END,
      datetime(dueAt) ASC,
      priority ASC,
      datetime(createdAt) DESC`
  );
}

export async function listCompletedTasksInMonth(monthKey) {
  // monthKey: YYYY-MM
  const start = dayjs(monthKey + '-01').startOf('month').toISOString();
  const end = dayjs(monthKey + '-01').endOf('month').toISOString();
  return all(
    `SELECT * FROM tasks WHERE status='completed' AND completedAt BETWEEN ? AND ? ORDER BY datetime(completedAt) DESC`,
    [start, end]
  );
}

export async function listTasksDueOn(dateKey) {
  // dateKey: YYYY-MM-DD; includes tasks due that day
  const start = dayjs(dateKey).startOf('day').toISOString();
  const end = dayjs(dateKey).endOf('day').toISOString();
  return all(
    `SELECT * FROM tasks WHERE dueAt BETWEEN ? AND ? ORDER BY datetime(dueAt) ASC`,
    [start, end]
  );
}

export async function listTasksWithDueDatesInRange(startISO, endISO) {
  return all(`SELECT * FROM tasks WHERE dueAt BETWEEN ? AND ? ORDER BY datetime(dueAt) ASC`, [startISO, endISO]);
}

export async function getTask(id) {
  return get('SELECT * FROM tasks WHERE id = ?', [id]);
}

export async function createTask(payload) {
  const {
    title,
    description,
    priority,
    dueAt,
    color,
    category,
    notificationId
  } = payload;

  const createdAt = new Date().toISOString();
  const res = await exec(
    `INSERT INTO tasks(title, description, priority, createdAt, dueAt, color, category, notificationId)
     VALUES(?,?,?,?,?,?,?,?)`,
    [title.trim(), description || null, priority ?? 2, createdAt, dueAt || null, color || null, category || 'personal', notificationId || null]
  );
  return res.lastInsertRowId;
}

export async function updateTask(id, payload) {
  const keys = Object.keys(payload);
  if (!keys.length) return;
  const sets = keys.map(k => `${k} = ?`).join(', ');
  const params = keys.map(k => payload[k]);
  params.push(id);
  await exec(`UPDATE tasks SET ${sets} WHERE id = ?`, params);
}

export async function markTaskCompleted(id, completedAtISO) {
  await exec(`UPDATE tasks SET status='completed', completedAt=? WHERE id=?`, [completedAtISO, id]);
}

export async function deleteTask(id) {
  await exec('DELETE FROM tasks WHERE id=?', [id]);
  await exec('DELETE FROM focus_sessions WHERE taskId=?', [id]);
}

export async function addFocusMs(id, additionalMs) {
  await exec('UPDATE tasks SET totalFocusMs = totalFocusMs + ? WHERE id = ?', [additionalMs, id]);
}

export async function listAllTasksForCalendar() {
  return all(`SELECT id,title,dueAt,color,category,status FROM tasks WHERE dueAt IS NOT NULL`);
}
