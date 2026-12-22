# service-integration

Integration owns adapters to external systems, synchronization jobs, import state and delivery state. This starter is ready to connect to its own PostgreSQL database and join the shared NATS request/reply system. It currently exposes only a health operation. No external provider, scheduler or durable message consumer is configured yet.

## Run locally

Start NATS and PostgreSQL, copy `.env.example` to `.env`, then run:

```sh
npm install
npm run db:migrate
npm start
```

The service joins the `service_integration` NATS queue group by default. To check its request/reply route, send an empty JSON object to `integration.system.v1.health`.

## Add an integration

1. Define the versioned NATS contract and the provider-facing configuration.
2. Keep provider parsing and protocol details in an adapter owned by this service.
3. Keep synchronization scenarios in domain-scoped `controllers/<entity>/srv/` modules.
4. Persist job IDs, source versions, cursors and deduplication keys in the Integration database.
5. Send normalized data to the owning service through its contract. Do not write directly to another service's database.

Background processing should use a durable messaging design with explicit idempotency before production imports or notifications are enabled.
