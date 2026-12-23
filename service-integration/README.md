# service-integration

Integration owns the external API, synchronization jobs, idempotency records and provider adapters. Its HTTP API accepts data from VyatSU; it sends each dataset to its owning service through versioned internal contracts.

## Внешний API ВятГУ

HTTP API listens on `HTTP_PORT` (3002 in Compose). OpenAPI is available at `GET /api/integration/v1/openapi.yml`; the RapiDoc page is at `http://localhost:8081/integration.html`.

All data methods require `Authorization: Bearer <INTEGRATION_API_TOKEN>`. Use separate random tokens for test and production, set them through deployment secrets, and rotate or revoke them when access changes.

The VyatSU data API has these methods:

- `POST /api/integration/v1/imports` imports one typed batch. It requires `Idempotency-Key` and accepts up to 500 records.
- `GET /api/integration/v1/imports/{importId}` returns status, counts and per-record outcomes.
- `GET /api/integration/v1/attendance` returns a filtered, paginated export of attendance records from closed sessions. Only existing attendance records are exported; an unmarked student is not inferred as absent. Unmapped user identities are excluded and counted.
- `GET /api/integration/v1/templates/catalog` returns the workbook version, sheet order, field names, types and download URL.
- `GET /api/integration/v1/templates/catalog.xlsx` downloads the current Excel template.
- `POST /api/integration/v1/imports/excel` accepts a filled `.xlsx` file using the ExcelJS workbook schema.

Excel template contains an instruction sheet, one empty data sheet per dataset and a separate `Примеры` sheet. The importer ignores the example sheet. Set `sourceVersion` in `Инструкция!B2`; keep the data sheet names and field headers. IDs should be stored as text. Dates use `YYYY-MM-DD`; each sheet accepts up to 500 records. `schedule` rows in one workbook must use the same group and full date range. An empty schedule snapshot is available through the JSON API.

The Excel import processes populated sheets in the dependency order described below. It uses the same validation, idempotency and downstream synchronization as the JSON endpoints. Reuse the same root `Idempotency-Key` only when retrying the same workbook.

`dataset` selects one of `faculties`, `programs`, `academic-periods`, `disciplines`, `groups`, `people`, `memberships`, `teaching-assignments` or `schedule`. OpenAPI defines a strict record schema for every dataset. The API fixes `sourceId` to `vyatsu`; external IDs from different datasets are scoped independently.

### Порядок загрузки

Import each batch with the same `sourceVersion` for one VyatSU export and a new idempotency key for each request. Send dependent datasets in this order:

1. `faculties` (a parent faculty must already exist if `parentFacultyExternalId` is used).
2. `programs`, `academic-periods` and `disciplines`.
3. `groups`, each referencing its faculty, program and academic period. The program must belong to the same faculty.
4. `people` (including student email and stable VyatSU person ID).
5. `memberships`, each referencing an imported person, group and period. The membership period must match the group period.
6. `teaching-assignments`, referencing an imported discipline, group, period and teacher.
7. `schedule`, one complete group/date-range snapshot per request. Its range and group are in `scope`; an empty `records` array clears that range.

Records are upserted by `{ sourceId, dataset, externalId }` (people use `externalPersonId`). Missing rows are preserved. Send an explicit inactive/archived/cancelled status to change lifecycle state. A batch that references a missing or inactive prerequisite is rejected as a whole; import the prerequisite first, then retry with a new idempotency key.

For schedule batches, Integration replaces the same group/date range in University’s catalog and Academic’s schedule. Retrying the same idempotency key returns the saved result and does not repeat the operation.

### Привязка аккаунта студента

Load the student profile before memberships. A `people` record may include `claimCode` and `claimCodeExpiresAt` at the same time as the initial profile. If membership data has not arrived, the import result reports `identityStatus: pending_membership`; once a later `memberships` batch establishes an active student membership in an active group and period, Integration updates eligibility automatically. There is no need to resend the code. A code is accepted only when the email matches the imported student record and the code is unexpired and unused.

Integration converts the code to a keyed HMAC verifier. Only the verifier is sent to Backend and stored there; the raw code is not written to import results or application logs. An active profile update without a new code preserves its existing verifier. An inactive person has their verifier disabled; lack of membership blocks its use without erasing a pending verifier.

The bot-facing routes do not use the university API bearer token:

- `POST /api/bot/v1/identities/claim` accepts provider, raw signed launch data, student email and one-time code.
- `POST /api/bot/v1/identities/authenticate` accepts provider and raw signed launch data for an already linked account.

Integration validates the platform signature and a five-minute freshness window, extracts the provider-scoped user ID, then calls Backend over a signed internal request. Configure `MAX_BOT_TOKEN`/`MAX_APPLICATION_ID`, `VK_APP_SECRET`/`VK_APPLICATION_ID`, and `TELEGRAM_BOT_TOKEN`/`TELEGRAM_APPLICATION_ID` through deployment secrets. An unset platform credential disables that provider. A provider user ID alone is not proof of identity.

When `TELEGRAM_BOT_TOKEN` is configured, Integration polls Telegram updates and replies to private `/start` messages with a Mini App button. `TELEGRAM_WEBAPP_URL` sets the button URL and defaults to `https://app-hs.dcmail.ru`.

## Run locally

Start Backend, Academic, University, NATS and PostgreSQL; copy `.env.example` to `.env`, then run:

```sh
npm install
npm run db:migrate
npm start
```

The service joins the `service_integration` NATS queue group by default. To check its request/reply route, send an empty JSON object to `integration.system.v1.health`.
