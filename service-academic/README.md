# service-academic

The root `index.js` validates configuration, initializes the gateway exported by `infrastructure/nats.js`, connects to PostgreSQL, registers NATS routes through `infrastructure/natsSubscribe.js`, and starts configured cron jobs. The Docker image runs database migrations before starting the service. Configuration is described in `schemas/environment.yml`; copy `.env.example` to `.env` for local development. Cron entries live in `schemas/cron.yml` and use operation IDs from `operations`.

NATS operations are declared in `schemas/nats/openapi.yml`, split by resource under `schemas/nats/paths`, and mapped to handlers in `operations`. Operation modules are loaded automatically when the service starts. Schedule operations read PostgreSQL for today or a date range; `academic.schedule.v1.replaceRange` atomically imports records for one group and date range.

The service does not seed schedule data. By default, it joins the `service_academic` queue group and responds using the NATS request/reply subject. NATS and PostgreSQL connection values are configured through environment variables listed in `.env.example`.

## Local startup

Start PostgreSQL and NATS, then run these commands from `service-academic`:

```sh
npm install
cp .env.example .env
npm run db:migrate
npm start
```

## Adding an operation

1. Add the NATS subject to `schemas/nats/openapi.yml` and reference an operation definition in `schemas/nats/paths/<resource>.yml`.
2. Define request and response schemas in `schemas/nats/components/<resource>.yml` when they are shared or have meaningful structure.
3. Add a controller under `controllers/<resource>/` and expose it from `operations/<resource>.js` using the matching OpenAPI `operationId`.
4. The subscriber validates the request against the OpenAPI definition and returns the handler result in the `{ data }` response envelope. Errors use the `{ error }` envelope.

Keep operation IDs unique across operation modules. The service checks this during startup.

## Database

Models belong in `infrastructure/db/sequelize/models`; migrations belong in `infrastructure/db/sequelize/migrations`. Use `npm run db:migrate` to apply migrations. The corresponding undo, create-migration, and create-model commands are listed in `package.json` scripts.
