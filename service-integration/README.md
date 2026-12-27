# service-integration

Integration owns the external API, synchronization jobs, idempotency records and provider adapters. Its HTTP API accepts data from VyatSU; it sends each dataset to its owning service through versioned internal contracts.

## Внешний API ВятГУ

HTTP API listens on `HTTP_PORT` (3002 in Compose). The full integration and bot documentation remains at `http://localhost:8082/`. The VyatSU-facing Excel documentation is published separately at `http://localhost:8089/` and contains only the template download and Excel import operations.

All data methods require `Authorization: Bearer <INTEGRATION_API_TOKEN>`. Use separate random tokens for test and production, set them through deployment secrets, and rotate or revoke them when access changes.

The public VyatSU Excel API has these methods:

- `GET /api/integration/v1/templates/catalog.xlsx` downloads the current Excel template.
- `POST /api/integration/v1/imports/excel` accepts a filled `.xlsx` file using the ExcelJS workbook schema.

Other Integration API methods, including JSON batch import, attendance export and bot identity routes, are documented on the full integration page and are not part of the public VyatSU Excel contract. The `x-public` OpenAPI extension selects documentation operations only; runtime access continues to be controlled by route authentication.

## Контекст учебного заведения и источник данных

`sourceId` identifies the system/channel that supplies records; it is not the university identity. A university can later use multiple sources, and external IDs remain scoped to `{ sourceId, dataset }`. For the current single VyatSU client, Integration sets `sourceId` to `vyatsu` on the server, so Excel rows do not contain it.

When another institution is onboarded, resolve each Integration credential to a server-side `{ institutionId, sourceId }` context. Do not accept either value from an import request. Add tenant storage and migration when that second-institution flow is implemented; the current single-client deployment does not need a speculative tenant table.

Academic records form relationships rather than one tree: faculties may be nested; programs belong to faculties; groups connect programs, faculties and academic periods; disciplines are independent curriculum records; memberships connect people, groups and periods; teaching assignments connect teachers, groups, disciplines and periods; schedule rows belong to a group and date range. Add departments/chairs as organizational units only if the university supplies them as separate data with an agreed relation to programs.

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

With the corresponding bot token configured, Integration registers /start and /help on startup, replacing the Telegram private command list and the MAX command list. Both bots reply to any private text with a launch button. MAX also handles bot_started. Telegram sets a default Mini App menu button. For a permanent MAX launch button, connect the Mini App in [MAX for partners](https://dev.max.ru/docs/maxbusiness/selectionservices) and select «Открыть». For a Telegram profile launch button, configure the Main Mini App in BotFather.

Only MAX API requests trust the additional [Russian Trusted Root CA](https://gu-st.ru/content/lending/russian_trusted_root_ca_pem.crt) bundled in `infrastructure/russian-trusted-root.pem`. Telegram uses `TELEGRAM_WEBAPP_URL`; it defaults to `https://app-hs.dcmail.ru`. MAX long polling is intended for initial integration; MAX recommends webhooks for production because polling has rate and event-retention limits.

## Run locally

Start Backend, Academic, University, NATS and PostgreSQL; copy `.env.example` to `.env`, then run:

```sh
npm install
npm run db:migrate
npm start
```

The service joins the `service_integration` NATS queue group by default. To check its request/reply route, send an empty JSON object to `integration.system.v1.health`.

Backend-owned routes can request import status with `integration.imports.v1.get` (`payload.id`), submit JSON with `integration.imports.v1.create`, import an XLSX object with `integration.imports.v1.importExcel`, and read catalog-template metadata with `integration.templates.v1.get`. `integration.templates.v1.getObject` generates the XLSX in shared object storage. Attendance export formatting and audit use `integration.attendance.v1.formatExport`; Backend supplies the Academic page and resolved identity mappings. Legacy HTTP routes remain available while callers move.

For XLSX import, Backend uploads to `integration/transient/imports/{uuid}.xlsx` and calls `integration.imports.v1.importExcel` with the object key and idempotency key. Integration validates the prefix, downloads and processes the file, then deletes it in `finally`. Configure an object-store lifecycle expiration of one day on `integration/transient/imports/` as recovery for interrupted workers. The catalog template is generated to the stable `integration/templates/catalog.xlsx` key and is not covered by the transient lifecycle rule.

### Уведомления студента

Backend после фиксации уведомления проверяет настройки внешней доставки, категории и канала. В NATS `integration.notifications.v1.deliver` передаются только категория, платформа, идентификатор приложения и адресат. Бот предлагает открыть UniFlow. Оценки и тексты обращений остаются в кабинете. Доставка через Core NATS однократная, без повторов при недоступности бота. История в приложении сохраняется независимо от результата отправки.

При обновлении перезагрузите конфигурацию NATS из `infrastructure/nats/nats.conf`. Telegram и MAX используют настроенные токены ботов и идентификаторы приложений. Для отправки через VK задайте в окружении service-integration секрет `VK_COMMUNITY_TOKEN` сообщества с правом отправки сообщений. Пользователь должен разрешить сообщения сообщества. Без токена отправка через VK отключена.
