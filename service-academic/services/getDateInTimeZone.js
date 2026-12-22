export default ({ date = new Date(), timeZone }) => {
  const dateValues = Object.fromEntries(new Intl.DateTimeFormat('en', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date).map(({ type, value }) => [type, value]));

  return `${dateValues.year}-${dateValues.month}-${dateValues.day}`;
};
