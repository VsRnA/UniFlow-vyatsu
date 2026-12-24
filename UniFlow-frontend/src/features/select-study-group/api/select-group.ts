import { apiRequest } from '../../../shared/api/client';
import type { StudyGroup } from '../../../entities/user';

export function selectStudyGroup(token: string, groupId: number | null) {
  return apiRequest<StudyGroup | null>('/users/v1/me/selected-group', {
    token,
    method: 'PUT',
    body: { groupId },
  });
}
