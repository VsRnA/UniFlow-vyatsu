export function academicTerm(day: string) {
  const year = Number(day.slice(0, 4));
  const month = Number(day.slice(5, 7));
  if (month >= 9) return year + '-1';
  return (year - 1) + (month === 1 ? '-1' : '-2');
}

export function examRange(term: string) {
  const year = Number(term.slice(0, 4));
  return term.endsWith('-1')
    ? { from: year + '-09-01', to: (year + 1) + '-01-31' }
    : { from: (year + 1) + '-02-01', to: (year + 1) + '-08-31' };
}
