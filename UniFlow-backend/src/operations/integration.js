import authenticateIdentity from '#controllers/integration/authenticateIdentity.js';
import claimIdentity from '#controllers/integration/claimIdentity.js';
import importGroups from '#controllers/integration/importGroups.js';
import importIdentityClaims from '#controllers/integration/importIdentityClaims.js';
import importMemberships from '#controllers/integration/importMemberships.js';
import resolveAttendanceIdentities from '#controllers/integration/resolveAttendanceIdentities.js';
import resolveTeachers from '#controllers/integration/resolveTeachers.js';
import updateIdentityEligibility from '#controllers/integration/updateIdentityEligibility.js';

import { groupNotice } from '#services/groupNotices.js';

export default {
  notifyScheduleChange: async ({ payload }) => {
    await groupNotice({
      ...payload,
      category: 'schedule',
      roles: ['student', 'leader', 'teacher'],
    });
    return {
      saved: true,
    };
  },
  importClaims: importIdentityClaims,
  updateIdentityEligibility,
  importGroups,
  importMemberships,
  resolveTeachers,
  resolveAttendanceIdentities,
  claimIdentity,
  authenticateIdentity,
};
