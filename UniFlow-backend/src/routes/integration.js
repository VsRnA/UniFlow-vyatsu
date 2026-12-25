import importIdentityClaims from '#controllers/integration/importIdentityClaims.js';
import claimIdentity from '#controllers/integration/claimIdentity.js';
import authenticateIdentity from '#controllers/integration/authenticateIdentity.js';
import importGroups from '#controllers/integration/importGroups.js';
import importMemberships from '#controllers/integration/importMemberships.js';
import resolveAttendanceIdentities from '#controllers/integration/resolveAttendanceIdentities.js';
import updateIdentityEligibility from '#controllers/integration/updateIdentityEligibility.js';

import resolveTeachers from '#controllers/integration/resolveTeachers.js';
import getImport from '#controllers/integration/getImport.js';
import importCatalogExcel from '#controllers/integration/importCatalogExcel.js';
import downloadCatalogTemplate from '#controllers/integration/downloadCatalogTemplate.js';
import createImport from '#controllers/integration/createImport.js';
import getCatalogTemplate from '#controllers/integration/getCatalogTemplate.js';
import exportAttendance from '#controllers/integration/exportAttendance.js';
import claimIdentityPublic from '#controllers/integration/claimIdentityPublic.js';
import authenticateIdentityPublic from '#controllers/integration/authenticateIdentityPublic.js';

export default [{
  verb: 'post',
  path: '/bot/v1/identities/claim',
  handler: claimIdentityPublic,
  integrationClientOnly: true,
}, {
  verb: 'post',
  path: '/bot/v1/identities/authenticate',
  handler: authenticateIdentityPublic,
  integrationClientOnly: true,
}, {
  verb: 'post',
  path: '/integration/v1/imports',
  handler: createImport,
  integrationClientOnly: true,
}, {
  verb: 'get',
  path: '/integration/v1/templates/catalog',
  handler: getCatalogTemplate,
  integrationClientOnly: true,
}, {
  verb: 'get',
  path: '/integration/v1/attendance',
  handler: exportAttendance,
  integrationClientOnly: true,
}, {
  verb: 'post',
  path: '/integration/v1/imports/excel',
  handler: importCatalogExcel,
  integrationClientOnly: true,
  rawUpload: true,
}, {
  verb: 'get',
  path: '/integration/v1/templates/catalog.xlsx',
  handler: downloadCatalogTemplate,
  integrationClientOnly: true,
}, {
  verb: 'get',
  path: '/integration/v1/imports/:importId',
  handler: getImport,
  integrationClientOnly: true,
}, {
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
