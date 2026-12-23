# service-schedule-parser

NATS service that discovers and parses schedules from external sources. The first adapter reads the public full-time student schedule page on old.vyatsu.ru, selects the current or next PDF for each group, and converts its timetable rows to the Academic `ScheduleItem` fields.

## NATS contract

- `scheduleParser.v1.listGroupSchedules` accepts `{ date, page, pageSize }` and returns a page of `{ groupCode, sourceUrl, from, to }` entries.
- `scheduleParser.v1.parseGroupSchedules` accepts up to five listed entries and returns one success or failure result per group. A PDF failure does not fail the other entries in its batch.
- `scheduleParser.v1.health` reports readiness and is used by Docker Compose.

The Academic service owns the schedule data. It runs the nightly import, calls these operations in pages and small batches, and atomically replaces each group's published date range.

## Run locally

Copy `.env.example` to `.env`, set the NATS token, then run:

```sh
npm install
npm start
```

The VyatSU source adapter has a bounded in-memory cache for the public page. Future sources can implement the same two operations under `adapters/scheduleSource/` and be registered in its index without changing the NATS or Academic contracts.
