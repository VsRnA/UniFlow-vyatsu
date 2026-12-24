import { apiRequest } from '../../../shared/api/client';
import type { CurrentUser, GroupMembership } from '../model/types';

export const getCurrentUser = (token: string) => apiRequest<CurrentUser>('/users/v1/me', { token });

export const getMyGroups = (token: string) => apiRequest<GroupMembership[]>('/users/v1/me/groups', { token });

