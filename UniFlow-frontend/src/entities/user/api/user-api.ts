import { apiRequest } from '../../../shared/api/client';
import type { CurrentUser, GroupMembership } from '../model/types';

export const getCurrentUser = (token: string, signal?: AbortSignal) => apiRequest<CurrentUser>('/users/v1/me', { token, signal });

export const getMyGroups = (token: string, signal?: AbortSignal) => apiRequest<GroupMembership[]>('/users/v1/me/groups', { token, signal });

