export function termName(code?: string | null) {
  if (!code) return 'Семестр не указан';
  const match = /^(\d{4})-(\d+)$/.exec(code);
  if (!match) return code;
  return match[2] + ' семестр · ' + match[1] + '/' + String(Number(match[1]) + 1).slice(-2);
}
