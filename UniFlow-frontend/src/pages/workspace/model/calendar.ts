const clock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Kirov',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

export function universityTime(now: Date) {
  const [day, time] = clock.format(now).split(' ');
  return { day, time };
}

export function shiftDay(day: string, offset: number) {
  const date = new Date(day);
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function weekOf(day: string) {
  const from = shiftDay(day, -(new Date(day).getUTCDay() + 6) % 7);
  return { from, to: shiftDay(from, 6) };
}

export function dayLabel(day: string) {
  return new Date(day).toLocaleDateString('ru-RU', {
    timeZone: 'UTC',
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  });
}
