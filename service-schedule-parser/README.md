# service-schedule-parser

NATS service that discovers and parses schedules from external sources. The first adapter reads the public full-time student schedule page on old.vyatsu.ru, selects the current or next PDF for each group, and converts its timetable rows to the Academic `ScheduleItem` fields.

## NATS contract

- `scheduleParser.v1.listGroupSchedules` accepts `{ date, page, pageSize }` and returns a page of `{ groupCode, sourceUrl, from, to }` entries. The first page also reports `skippedGroups`, `ambiguousGroups` and the competing links in `ambiguousSchedules`.
- `scheduleParser.v1.parseGroupSchedules` accepts up to five listed entries and returns one success or failure result per group. A PDF failure does not fail the other entries in its batch.
- `scheduleParser.v1.health` reports readiness and is used by Docker Compose.

Academic owns the schedule data. Deploy both services together or update the parser first. Academic accepts a matching `SUCCESS` result with a nonempty lesson list, matching statistics and no structural warnings. `CHECK_FIELDS` is advisory. `EMPTY`, `PARTIAL`, `FAILED` and `TIMEOUT` leave the published range intact.

The parser checks that a standard two-week table has seven time slots per day, including empty slots. It handles a header-only cover page and both directions of a split cell. A broken interval, missing day or unresolved continuation blocks publication.

During the nightly import Academic compares the entire range under a database lock. Unchanged data keeps its row IDs. An empty replacement, a drop of 50% or more, or lost slots or subgroup alternatives without additions require review. A real cancellation can trigger this guard. After checking the source, use the existing manual range replacement operation. Attendance journals remain protected.

Each download uses at most three attempts within 45 seconds. Academic makes one more pass over timed-out or retryable groups after the initial import. A server-specified cooldown that cannot be honored within the deadline prevents an immediate retry.

## Choosing between simultaneous publications

The parser prefers the most recent current period, then the earliest upcoming one. If multiple PDFs share the selected start date, Academic logs their links and skips that group. After confirming the correct file, set `VYATSU_PDF_OVERRIDES` in the Compose environment or the parser's local environment and restart the service. This example illustrates the syntax only.

```dotenv
VYATSU_PDF_OVERRIDES='{"ТиТб-1801-01-00":"27042_1_21122026_03012027.pdf"}'
```

Only a filename already listed for that group and period can break a tie. A stale entry cannot force an archived schedule into a later import.

## Run locally

Use Node.js 24, copy `.env.example` to `.env`, and set the NATS host and token.

```sh
npm install
npm start
```

For an isolated HTTP inspection, run `docker compose -f compose.test.yml up --build` from this directory. The server binds to `127.0.0.1:3080` on the host. A sample request is shown below.

```sh
curl 'http://127.0.0.1:3080/parse?url=https://old.vyatsu.ru/reports/schedule/Group/26981_1_21122026_03012027.pdf&groupCode=ПОДб-1701-08-00&from=2026-12-21&to=2026-12-27'
```

The HTTP inspector exposes diagnostic partial results. Check `status` and `warnings` even for a 200 response. The optional date filter is inclusive. `count` is the filtered size and `statistics` describes the complete PDF.

## Verification

```sh
npm test
npm run test:live
npm run test:audit
```

The default suite uses synthetic PDF coordinates, local HTTP and simulated network failures. Run `npm test` in `../service-academic` for the database and import guards with mocked repositories and NATS.

The two opt-in suites require installed dependencies. They check four groups or all 65 groups with discrepancies in the 25 December 2026 audit. The full baseline covers 109 intervals. The reference counts in `tests/audit-2026-12-25.json` come from `../UniFlow-schedule-audit-2026-12-25.md`. These checks validate parsed totals, time slots and the NATS response schema without writing to the database. The site may revise or remove files. Set `SCHEDULE_FIXTURES_DIR` to a directory of archived PDFs with their original filenames to run entirely offline. Missing files then fail the tests.

## Cache and monitoring

The catalog lives in memory for 30 minutes. Successful results are cached for 15 minutes, up to 100 documents. The main Compose stack also mounts a named volume at `SCHEDULE_CACHE_DIR`. For a local process set this variable to a writable directory to enable the disk cache. After the in-memory TTL the parser downloads the PDF again, compares its SHA-256 digest and reuses a matching successful parse. Disk entries are pruned periodically to 1,024 files. Increment `FORMAT` in `diskCache.js` when extraction rules or the result schema change.

The parser exports Prometheus counters on port 9090 at `/metrics`. To add the optional dashboard, set `GRAFANA_ADMIN_PASSWORD` in the backend Compose environment and run the following command from `UniFlow-backend`.

```sh
docker compose -f docker-compose.yml -f compose.monitoring.yml up -d --build
```

Open [Grafana](http://127.0.0.1:3030) as `admin`. The overlay enables Academic import metrics on the internal network. Parser counters reset at process restart. The last-run panels populate when the scheduled job runs. Accepted groups include unchanged schedules.
