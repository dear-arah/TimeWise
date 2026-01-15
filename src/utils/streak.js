import dayjs from 'dayjs';

export function computeNextStreak({ lastFocusDateKey, currentStreakCount, todayKey }) {
  if (!lastFocusDateKey) {
    return { streakCount: 1, lastFocusDateKey: todayKey, started: true };
  }
  if (lastFocusDateKey === todayKey) {
    return { streakCount: currentStreakCount, lastFocusDateKey, started: currentStreakCount > 0 };
  }
  const yesterdayKey = dayjs(todayKey).subtract(1, 'day').format('YYYY-MM-DD');
  if (lastFocusDateKey === yesterdayKey) {
    return { streakCount: currentStreakCount + 1, lastFocusDateKey: todayKey, started: true };
  }
  return { streakCount: 1, lastFocusDateKey: todayKey, started: true };
}
