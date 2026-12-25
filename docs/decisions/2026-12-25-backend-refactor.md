# Backend refactor decisions

Date: 2026-12-25

## Scope

The refactor follows the backend portions of `REFACTOR_PLAN.md`. Frontend files and frontend proxy configuration are outside this work. AI Bot implementation and wiring are excluded because that service is already handled separately. Automated tests and test suites are not run or added in this task, per the task instruction. Existing HTTP inputs remain available until their callers are migrated.

## Service ownership and background calls

- Backend owns public HTTP authentication, authorization, HTTP response contracts, and orchestration of synchronous user-facing reads and writes.
- Integration retains ownership of external import jobs, spreadsheet parsing, import/export transformations, and import status persistence. It may call University and Academic through NATS for a background import workflow. It does not synchronously call Backend over HTTP.
- Academic owns schedule persistence and the scheduled refresh workflow. It calls Schedule Parser through NATS and applies successful results. Failed parsing must not replace the previously stored schedule range.
- Backend owns synchronous attendance export orchestration. It obtains academic records and resolves identities through owner APIs; Integration remains responsible for formatting the external export DTO/file.
- Bot provider verification stays in provider adapters until the backend bot identity operations are moved with equivalent signature, freshness, and one-time-code checks. Existing bot entry points remain available through client migration.

These choices preserve the current data owners and the plan's documented background exceptions while removing synchronous Backend↔Integration cycles as routes are migrated.

## API and compatibility

- Existing v1 HTTP response semantics and NATS operation contracts are preserved during extraction. Any incompatible change needs a separately versioned contract and rollout.
- Import status is the first planned Integration operation to expose through Backend; the Integration HTTP route remains until callers are migrated.
- Preserve the existing Public OpenAPI allowlist from Integration: only Excel import and XLSX template download are marked `x-public: true`. This publishes documentation, not anonymous execution; both operations still require the Integration bearer token. All other methods remain excluded.
- Integration imports remain synchronous at this stage because changing them to accepted-job/202 semantics would change a live contract. Durable asynchronous behavior requires a versioned API decision.

## Security and operations

- NATS is the only service-to-service request transport. Each service continues to own its database and migrations.
- Request context is created by the trusted caller and carries a request ID. Provider tokens, user JWTs, and raw one-time codes do not cross NATS boundaries.
- Deployment changes preserve existing named volumes and database names. Production exposure is limited to the public reverse proxy; internal service ports remain private.

## Deferred verification

The plan requests regression and contract tests. They are intentionally deferred for this task because the user explicitly requested no testing. Static review and implementation work do not establish runtime compatibility, authorization correctness, database migration safety, or deployment behavior.

## Current Integration migration state

- Backend exposes the Integration HTTP route family and calls Integration through `integration.imports.v1.*`, `integration.templates.v1.*`, and `integration.attendance.v1.formatExport`. Legacy Integration HTTP routes remain available through client migration.
- Integration import processing and attendance formatting call Core-owned NATS operations for claims, eligibility, groups, memberships, teacher resolution, attendance identity resolution, and bot identity claim/authentication. Source no longer contains Integration-to-Backend HTTP calls.
- XLSX bytes use shared S3-compatible object storage. Backend writes uploads under `integration/transient/imports/{uuid}.xlsx`; Integration validates, downloads, processes and deletes them. A one-day bucket lifecycle rule is the recovery path for interrupted cleanup. The generated template uses stable key `integration/templates/catalog.xlsx`.
- Backend owns attendance orchestration: it obtains the page from Academic, resolves Core identities, then asks Integration to format and audit the result.
- Integration continues to own provider launch signature/freshness checks for legacy bot routes, then invokes Backend identity scenarios over NATS. Backend identity NATS operations are also available for future channel adapters.
- NATS subject ACLs are in `infrastructure/nats/nats.conf`; current in-repository clients have distinct credentials and scoped permissions. Deployed credentials and consumers outside this repository remain to be confirmed.
