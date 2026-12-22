# service-university

University owns normalized reference data from the university domain. This starter is ready to connect to its own PostgreSQL database and join the shared NATS request/reply system. It currently exposes only a health operation and does not define university entities yet.

## Run locally

Start NATS and PostgreSQL, copy `.env.example` to `.env`, then run:

```sh
npm install
npm run db:migrate
npm start
```

The service joins the `service_university` NATS queue group by default. To check its request/reply route, send an empty JSON object to `university.system.v1.health`.

## Add a domain operation

1. Define the versioned subject and request/response contract under `schemas/nats/`.
2. Add a thin controller under `controllers/<entity>/` and its scenario under `controllers/<entity>/srv/` when the operation has business behavior.
3. Add repository functions under `repositories/<entity>/` for data access.
4. Add models and migrations under `infrastructure/db/sequelize/`.

University owns only university reference data. It does not write to Academic or Backend databases.
