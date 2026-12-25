// Compare multisets: the same time may legitimately have several alternatives.
function isSubset(rows, reference, key) {
  const available = new Map();
  for (const row of reference) {
    const id = key(row);
    available.set(id, (available.get(id) ?? 0) + 1);
  }
  for (const row of rows) {
    const id = key(row);
    const count = available.get(id);
    if (!count) return false;
    available.set(id, count - 1);
  }
  return true;
}

const slot = (entry) => [entry.date, entry.startsAt, entry.endsAt, entry.subgroup ?? null];
const slotKey = (entry) => JSON.stringify(slot(entry));
const entryKey = (entry) => JSON.stringify([
  ...slot(entry), entry.subject, entry.lessonType, entry.teacher, entry.teacherUserId, entry.room, entry.sourceId,
]);

export default function compareSchedule(existing, incoming) {
  if (!incoming.length || incoming.length * 2 <= existing.length) return 'suspicious';
  if (existing.length === incoming.length && isSubset(incoming, existing, entryKey)) return 'unchanged';
  // If only rows vanished, an extraction failure is indistinguishable from cancellations.
  // Leave the published range intact until an explicit replacement is made.
  if (incoming.length < existing.length && isSubset(incoming, existing, slotKey)) return 'suspicious';
  return 'changed';
}
