import importIdentityClaims from '#controllers/integration/importIdentityClaims.js';
import claimIdentity from '#controllers/integration/claimIdentity.js';
import authenticateIdentity from '#controllers/integration/authenticateIdentity.js';
import importGroups from '#controllers/integration/importGroups.js';
import importMemberships from '#controllers/integration/importMemberships.js';
import resolveAttendanceIdentities from '#controllers/integration/resolveAttendanceIdentities.js';
import updateIdentityEligibility from '#controllers/integration/updateIdentityEligibility.js';

import resolveTeachers from '#controllers/integration/resolveTeachers.js';

export default [{
  verb: 'post',
  path: '/internal/integration/v1/teachers/resolve',
  handler: resolveTeachers,
  integrationOnly: true,
}, {
  verb: 'post',
  path: '/internal/integration/v1/people/claims',
  handler: importIdentityClaims,
  integrationOnly: true,
}, {
  verb: 'post',
  path: '/internal/integration/v1/people/eligibility',
  handler: updateIdentityEligibility,
  integrationOnly: true,
}, {
  verb: 'post',
  path: '/internal/integration/v1/identities/claim',
  handler: claimIdentity,
  integrationOnly: true,
}, {
  verb: 'post',
  path: '/internal/integration/v1/identities/authenticate',
  handler: authenticateIdentity,
  integrationOnly: true,
}, {
  verb: 'post',
  path: '/internal/integration/v1/groups/import',
  handler: importGroups,
  integrationOnly: true,
}, {
  verb: 'post',
  path: '/internal/integration/v1/memberships/import',
  handler: importMemberships,
  integrationOnly: true,
}, {
  verb: 'post',
  path: '/internal/integration/v1/attendance/identities',
  handler: resolveAttendanceIdentities,
  integrationOnly: true,
}];
