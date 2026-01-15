// Point System:
// +250 points - first task completion
// +20 points - 10 mins or less spent on a task
// +50 points - more than 10 mins but less than an hour
// +70 points - more than an hour but less than 7 hours
// +100 points - 7 hours and above
// Source: TimeWise Project Scope PDF.
export function durationBonusPoints(durationMs) {
  const mins = durationMs / 60000;
  if (mins <= 10) return 20;
  if (mins > 10 && mins < 60) return 50;
  const hours = mins / 60;
  if (hours >= 1 && hours < 7) return 70;
  return 100; // 7 hours and above
}

export function avatarLevel(points) {
  if (points >= 5000) return { level: 5, name: 'Adult Penguin', nextAt: 5000 };
  if (points >= 4000) return { level: 4, name: 'Baby Penguin', nextAt: 5000 };
  if (points >= 3000) return { level: 3, name: 'Chick', nextAt: 4000 };
  if (points >= 2000) return { level: 2, name: 'Chick Peek', nextAt: 3000 };
  if (points >= 1000) return { level: 1, name: 'Cracked Egg', nextAt: 2000 };
  return { level: 0, name: 'Egg', nextAt: 1000 };
}

export function avatarLabel(level) {
  switch (level) {
    case 0: return '🥚';
    case 1: return '🥚✨';
    case 2: return '🐣';
    case 3: return '🐥';
    case 4: return '🐧';
    case 5: return '🐧👑';
    default: return '🥚';
  }
}
