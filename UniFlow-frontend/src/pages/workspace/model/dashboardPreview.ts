import { createStore, del, get, set } from 'idb-keyval';
import type { Dashboard } from '../../../shared/api/academic.generated';

let store: ReturnType<typeof createStore> | undefined;
const storage = () => store ??= createStore('uniflow-workspace', 'previews');
const key = 'last-dashboard';

export function makePreview(scope: string, data: Dashboard, groupCode: string, teacher: boolean) {
  const schedule = teacher ? [] : data.schedule
    .filter(item => item.groupCode === groupCode && item.date === data.day)
    .map(({ id, date, startsAt, endsAt, subject, room, lessonType }) =>
      ({ id, groupCode, date, startsAt, endsAt, subject, room, lessonType }));
  const courses = data.summary.courses.map(({ id, name }) => ({ id, name }));
  return { scope, savedAt: Date.now(), schedule, courses };
}
type Preview = ReturnType<typeof makePreview>;

export async function readPreview(scope: string) {
  try {
    const preview = await get<Preview>(key, storage());
    if (!preview || preview.scope !== scope || !Array.isArray(preview.schedule) || !Array.isArray(preview.courses)) return;
    const age = Date.now() - preview.savedAt;
    if (age >= 0 && age < 15 * 60_000) {
      return { courses: preview.courses, schedule: age < 5 * 60_000 ? preview.schedule : [] };
    }
  } catch { /* Some WebViews disable IndexedDB. */ }
}

export async function writePreview(preview: Preview) {
  try { await set(key, preview, storage()); } catch { /* Optional cache. */ }
}

export async function clearPreview() {
  try { await del(key, storage()); } catch { /* Storage may be unavailable. */ }
}
