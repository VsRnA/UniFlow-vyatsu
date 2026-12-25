# Статический инвентарь API и связей

Снимок исходников на 2026-12-25. Источники: `UniFlow-backend/src/routes`, runtime middleware в `infrastructure/express.js`, repository producers, `operations/*.js`, NATS `openapi.yml`/path schemas и конфигурации БД. Это статический обход, не трассировка runtime. Клиенты, которых нет в репозитории, и внешние scopes из исходников не выводятся.

## HTTP API Backend

Все адреса ниже регистрируются с префиксом `/api`. HTTP request schema/controller берутся из OpenAPI и `createController`; controller = указанный handler. «Session» означает `authedOnly` и Passport auth. «Integration token» — `verifyIntegrationClientToken`; «Integration assertion» — `verifyIntegrationAssertion`. Для каждого NATS-backed controller указана операция из repository; локальные Core операции помечены `local`.

| Method / path | Access middleware | Controller | srv/repository/subject | Data owner |
|---|---|---|---|---|
| POST `/users/v1` | — | user/create | local Core | Backend |
| POST `/users/v1/session` | — | user/createSession | local Core | Backend |
| GET `/users/v1/me` | Session | user/getMe | local Core | Backend |
| GET `/users/v1/me/groups` | Session | user/getMyGroups | Core membership data | Backend |
| PUT `/users/v1/me/selected-group` | Session | user/selectGroup | local Core | Backend |
| GET `/academic/v1/attendance/history` | Session | academic/attendanceHistory | `academic.attendance.v1.history` | Academic |
| GET `/academic/v1/schedule/today` | — | academic/list | `academic.schedule.v1.getToday` | Academic |
| GET `/academic/v1/schedule` | — | academic/list | `academic.schedule.v1.getRange` | Academic |
| PUT `/academic/v1/schedule/:scheduleId/room-override` | Session | academic/overrideScheduleRoom | `academic.schedule.v1.overrideRoom` | Academic |
| DELETE `/academic/v1/schedule/:scheduleId/room-override` | Session | academic/clearScheduleRoomOverride | `academic.schedule.v1.clearRoomOverride` | Academic |
| GET `/academic/v1/schedule/me` | Session | academic/listTeacherSchedule | `academic.schedule.v1.getTeacherRange` | Academic |
| GET `/academic/v1/teachers/:teacherId/schedule` | Session | academic/listTeacherSchedule | `academic.schedule.v1.getTeacherRange` | Academic |
| GET `/academic/v1/courses` | Session | academic/listCourses | `academic.courses.v1.list` | Academic |
| POST `/academic/v1/courses` | Session | academic/createCourse | `academic.courses.v1.create` | Academic |
| GET `/academic/v1/courses/:courseId` | Session | academic/getCourse | `academic.courses.v1.get` | Academic |
| GET `/academic/v1/courses/:courseId/materials` | Session | academic/listCourseMaterials | `academic.courseMaterials.v1.list` | Academic |
| POST `/academic/v1/courses/:courseId/materials` | Session, upload | academic/createCourseMaterial | `academic.courseMaterials.v1.create` | Academic; object storage adapter |
| GET `/academic/v1/courses/:courseId/announcements` | Session | academic/listCourseAnnouncements | `academic.courseAnnouncements.v1.list` | Academic |
| POST `/academic/v1/courses/:courseId/announcements` | Session | academic/createCourseAnnouncement | `academic.courseAnnouncements.v1.create` | Academic |
| GET `/academic/v1/courses/:courseId/assignments` | Session | academic/listAssignments | `academic.assignments.v1.list` | Academic |
| POST `/academic/v1/courses/:courseId/assignments` | Session | academic/createAssignment | `academic.assignments.v1.create` | Academic |
| GET `/academic/v1/assignments/:assignmentId` | Session | academic/getAssignment | `academic.assignments.v1.get` | Academic |
| GET `/academic/v1/assignments/:assignmentId/variants` | Session | academic/listAssignmentVariants | `academic.assignmentVariants.v1.list` | Academic |
| POST `/academic/v1/assignments/:assignmentId/variants` | Session | academic/createAssignmentVariant | `academic.assignmentVariants.v1.create` | Academic |
| POST `/academic/v1/assignments/:assignmentId/variant-selection` | Session | academic/selectAssignmentVariant | `academic.assignmentVariants.v1.select` | Academic |
| GET `/academic/v1/assignments/:assignmentId/grades` | Session | academic/listAssignmentGrades | `academic.grades.v1.list` | Academic |
| POST `/academic/v1/assignments/:assignmentId/grades` | Session | academic/createAssignmentGrade | `academic.grades.v1.create` | Academic |
| GET `/academic/v1/assignments/:assignmentId/grades/me` | Session | academic/listMyAssignmentGrades | `academic.grades.v1.list` (self-filter in Backend) | Academic |
| POST `/academic/v1/assignments/:assignmentId/submissions` | Session, upload | academic/createSubmission | `academic.submissions.v1.submit` | Academic; object storage adapter |
| GET `/academic/v1/assignments/:assignmentId/submissions` | Session | academic/listSubmissions | `academic.submissions.v1.list` | Academic |
| GET `/academic/v1/assignments/:assignmentId/submissions/me` | Session | academic/listMySubmissions | `academic.submissions.v1.list` (self-filter in Backend) | Academic |
| PATCH `/academic/v1/submissions/:submissionId` | Session | academic/reviewSubmission | `academic.submissions.v1.review` | Academic |
| GET `/academic/v1/submissions/:submissionId/file` | Session | academic/getSubmissionFile | `academic.submissions.v1.file` | Academic; object storage adapter |
| POST `/academic/v1/schedule/:scheduleId/attendance` | Session | academic/openAttendance | `academic.attendance.v1.open` | Academic |
| POST `/academic/v1/attendance/sessions/:sessionId/claim` | Session | academic/claimAttendance | `academic.attendance.v1.claim` | Academic |
| GET `/academic/v1/attendance/sessions/:sessionId/records` | Session | academic/listAttendance | `academic.attendance.v1.list` | Academic |
| GET `/academic/v1/attendance/sessions/:sessionId/records/me` | Session | academic/getMyAttendance | `academic.attendance.v1.mine` | Academic |
| PUT `/academic/v1/attendance/sessions/:sessionId/records/:userId` | Session | academic/correctAttendance | `academic.attendance.v1.correct` | Academic |
| PATCH `/academic/v1/attendance/sessions/:sessionId` | Session | academic/closeAttendance | `academic.attendance.v1.close` | Academic |
| GET `/announcements/v1` | — | announcement/list | `university.announcements.v1.list` | University |
| POST `/announcements/v1` | Session | announcement/create | `university.announcements.v1.create` | University |
| GET `/groups/v1` | — | groups/list | Core local query | Backend |
| POST `/groups/v1` | Session | groups/create | Core local write | Backend |
| GET `/groups/v1/:groupId/members` | Session | groups/listMembers | Core local query | Backend |
| POST `/groups/v1/:groupId/members` | Session | groups/addMember | Core local write | Backend |
| DELETE `/groups/v1/:groupId/members/:userId` | Session | groups/removeMember | Core local write | Backend |
| POST `/integration/v1/imports` | Integration token | integration/createImport | `integration.imports.v1.create` | Integration |
| GET `/integration/v1/templates/catalog` | Integration token | integration/getCatalogTemplate | `integration.templates.v1.get` | Integration |
| GET `/integration/v1/attendance` | Integration token | integration/exportAttendance → `academic.integration.v1.exportAttendance` then `integration.attendance.v1.formatExport` | Academic data; Integration formatting | Academic / Integration |
| POST `/integration/v1/imports/excel` | Integration token, raw upload | integration/importCatalogExcel | object upload then `integration.imports.v1.importExcel` | Integration |
| GET `/integration/v1/templates/catalog.xlsx` | Integration token | integration/downloadCatalogTemplate | `integration.templates.v1.getObject` | Integration |
| GET `/integration/v1/imports/:importId` | Integration token | integration/getImport | `integration.imports.v1.get` | Integration |
| POST `/internal/integration/v1/teachers/resolve` | Integration assertion | integration/resolveTeachers | local Core identity lookup | Backend |
| POST `/internal/integration/v1/people/claims` | Integration assertion | integration/importIdentityClaims | local Core write | Backend |
| POST `/internal/integration/v1/people/eligibility` | Integration assertion | integration/updateIdentityEligibility | local Core write | Backend |
| POST `/internal/integration/v1/identities/claim` | Integration assertion | integration/claimIdentity | local identity claim scenario | Backend |
| POST `/internal/integration/v1/identities/authenticate` | Integration assertion | integration/authenticateIdentity | local identity auth scenario | Backend |
| POST `/internal/integration/v1/groups/import` | Integration assertion | integration/importGroups | local Core write | Backend |
| POST `/internal/integration/v1/memberships/import` | Integration assertion | integration/importMemberships | local Core write | Backend |
| POST `/internal/integration/v1/attendance/identities` | Integration assertion | integration/resolveAttendanceIdentities | local Core identity lookup | Backend |

`/docs/public` and its JSON endpoint have no auth middleware; `/docs/dev` and its JSON endpoint use Passport auth. These docs routes are registered outside the route manifest and are not business API operations.

## NATS operations and known consumers

Schemas/runtime registration are in each service's `schemas/nats/openapi.yml`, `infrastructure/nats/routes.js` (where present), and `operations/*.js`. Owners below are service that subscribes and writes its local data. «Unknown» means no producer or consumer is present in this repository, not that no deployed client exists.

| Subject(s) | Consumer / data owner | Known producer in repository |
|---|---|---|
| `academic.system.v1.health`; `academic.schedule.v1.getToday`, `.getRange`, `.getTeacherRange`, `.replaceRange`, `.overrideRoom`, `.clearRoomOverride` | service-academic / Academic | Backend repositories/healthcheck; Integration produces replaceRange in import orchestration |
| `academic.courses.v1.list`, `.create`, `.get`, `.sync` | service-academic / Academic | Backend repositories; Integration produces sync |
| `academic.courseMaterials.v1.list`, `.create`; `academic.assignments.v1.list`, `.get`, `.create`; `academic.assignmentVariants.v1.list`, `.create`, `.select`; `academic.grades.v1.list`, `.create`; `academic.submissions.v1.submit`, `.list`, `.review`, `.file` | service-academic / Academic | Backend repositories |
| `academic.attendance.v1.open`, `.context`, `.claim`, `.list`, `.correct`, `.close`, `.mine`, `.history`; `academic.integration.v1.exportAttendance` | service-academic / Academic | Backend repositories; Integration produces exportAttendance |
| `academic.courseAnnouncements.v1.list`, `.create` | service-academic / Academic | Backend repositories |
| `university.system.v1.health`; `university.announcements.v1.list`, `.create`; `university.catalog.v1.importBatch`; `university.people.v1.getAcademicContext` | service-university / University | Backend repositories/healthcheck for announcements; Integration produces importBatch and getAcademicContext |
| `integration.system.v1.health`, `integration.imports.v1.get`, `.create`, `.importExcel`, `integration.templates.v1.get`, `.getObject`, `integration.attendance.v1.formatExport` | service-integration / Integration | Backend repositories for imports/templates/export; healthcheck for health |
| `scheduleParser.v1.health`, `.listGroupSchedules`, `.parseGroupSchedules` | service-schedule-parser / external schedule source adapter | Academic repository for list/parse; healthcheck for health |
| `academic.system.v1.health` | service-academic / Academic | Academic Compose healthcheck |
| `university.system.v1.health` | service-university / University | University Compose healthcheck |
| `integration.system.v1.health` | service-integration / Integration | Integration Compose healthcheck |
| `backend.people.claims.v1.import`, `backend.people.eligibility.v1.update`, `backend.groups.v1.import`, `backend.memberships.v1.import`, `backend.teachers.v1.resolve`, `backend.attendance.identities.v1.resolve`, `backend.identities.v1.claim`, `backend.identities.v1.authenticate` | UniFlow-backend / Core | service-integration produces these requests |

## Other dependencies and unresolved inventory

- **Reverse HTTP:** searched service/backend source for `fetch`, axios and HTTP request clients. No service-to-service HTTP caller was found. Outbound HTTP currently found is to external Telegram/MAX APIs from Integration adapters and the VyatSU schedule index/PDF source from Schedule Parser. Existing Integration-to-Backend HTTP calls described by old plan appear removed in current source; confirm deployed callers before disabling legacy endpoints.
- **Background work:** Academic has `schemas/cron.yml` operation `importGroupSchedules` (`0 0 * * *`), now guarded by PostgreSQL advisory lock across replicas. Integration's existing Telegram/MAX polling stays enabled in this backend-only change. Import jobs run in Integration through NATS request/reply; durable restart/idempotency guarantees need operational confirmation.
- **Cross-DB access:** Backend and each data service configure their own DB clients; source search found no service importing another service's Sequelize/model/repository. DB host/name/user values are environment-driven, so actual physical database separation and credentials cannot be proven from source alone. Confirm deployed credentials and database names before claiming isolation.
- **Groups and memberships:** Core owns local group/member routes; University owns official catalog data and exposes academic context/import. There is no shared model/repository access in Academic. Whether Core groups/memberships duplicate University records, and which records/IDs/permissions can be migrated, requires data-level reconciliation; no migration is proposed from static source review.
- **HTTP clients and access semantics:** repository contains no complete external client inventory or deployed credential registry. The Public OpenAPI allowlist follows existing `x-public` markers: Excel import and XLSX template download only. Integration-token identity and scope of deployed consumers remain unresolved.
- **NATS ACLs:** `infrastructure/nats/nats.conf` defines per-service users and subject permissions. Verify deployed credentials, queue groups, timeouts and readiness against the target environment.
