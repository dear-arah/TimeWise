import { all, exec } from './index';

export async function startFocusSession(taskId, startAtISO, dateKey) {
  const res = await exec(
    `INSERT INTO focus_sessions(taskId, startAt, dateKey) VALUES(?,?,?)`,
    [taskId, startAtISO, dateKey]
  );
  return res.lastInsertRowId;
}

export async function endFocusSession(sessionId, endAtISO, durationMs) {
  await exec(
    `UPDATE focus_sessions SET endAt=?, durationMs=? WHERE id=?`,
    [endAtISO, durationMs, sessionId]
  );
}

export async function listSessionsForDate(dateKey) {
  return all(
    `SELECT fs.*, t.title, t.color
     FROM focus_sessions fs
     JOIN tasks t ON t.id = fs.taskId
     WHERE fs.dateKey = ? AND fs.endAt IS NOT NULL
     ORDER BY datetime(fs.startAt) ASC`,
    [dateKey]
  );
}

export async function listSessionsInMonth(monthKey) {
  return all(
    `SELECT * FROM focus_sessions WHERE dateKey LIKE ? AND endAt IS NOT NULL`,
    [monthKey + '%']
  );
}
