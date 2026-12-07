export function dateKey(date, timezone = 'Asia/Shanghai') {
  return new Intl.DateTimeFormat('en-CA', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date);
}
export function streaks(daily) {
  const active = new Set(daily.filter(x => Number(x.count) > 0).map(x => x.date));
  const days = [...active].sort();
  let longest = 0, current = 0, previous = null;
  for (const d of days) {
    const dt = new Date(`${d}T00:00:00Z`);
    const diff = previous ? (dt - previous) / 86400000 : 1;
    current = diff === 1 ? current + 1 : 1;
    longest = Math.max(longest, current);
    previous = dt;
  }
  return { activeDays: days.length, longestStreak: longest };
}
