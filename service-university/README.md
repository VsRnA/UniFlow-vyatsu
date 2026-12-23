# service-university

University owns the official reference data imported from VyatSU: faculties, programs, periods, disciplines, groups, people, memberships, teaching assignments and the source schedule snapshot. It uses a dedicated PostgreSQL database and joins the shared NATS request/reply system.

`university.catalog.v1.importBatch` accepts an authorized Integration request and upserts one dataset in one database transaction. Stable external IDs are scoped by source and dataset. Explicit catalog relations connect a program to a faculty, a group to faculty/program/period, a membership to person/group/period, and assignments and schedule entries to their related records. Missing or inactive references reject the whole batch. No service writes directly to University’s database.

People are also projected into `university_people` for identity lookup. `university.people.v1.getAcademicContext` returns an active person’s current memberships with group, faculty, program and period context. The API requires a short-lived signed Integration assertion. Claim-code verifiers belong to Backend and are never stored here.

Integration mirrors group and membership changes into Backend so linked accounts receive platform group memberships. Schedule imports also replace the requested group/date range in Academic, which remains the owner of the app-facing schedule.

## Run locally

Start NATS and PostgreSQL, copy `.env.example` to `.env`, then run:

```sh
npm install
npm run db:migrate
npm start
```

The service joins the `service_university` NATS queue group by default. To check its request/reply route, send an empty JSON object to `university.system.v1.health`.
