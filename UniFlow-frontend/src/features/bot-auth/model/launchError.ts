import { ApiError } from '../../../shared/api/client.ts';

export const legacyLaunchError = 'Данные запуска платформы недействительны или устарели';

export function needsRelaunch(error: unknown) {
  if (!(error instanceof ApiError)) return false;
  return error.code === 'ERR_LAUNCH_EXPIRED'
    || error.message === legacyLaunchError;
}
