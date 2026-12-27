import { QueryClient } from '@tanstack/react-query';

const minute = 60_000;
export const freshness = {
  profile: 30 * minute,
  courses: 15 * minute,
  schedule: 5 * minute,
  announcements: 15 * minute,
  // Material download URLs are signed for five minutes.
  materials: 4 * minute,
  progress: minute,
};

export function sessionCache() {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: freshness.profile, networkMode: 'always' } },
  });
}
