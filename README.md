# UniFlow

Monorepo for UniFlow backend services.

## Projects

- `UniFlow-backend` — shared API, authentication, user and role management.
- `UniFlow-frontend` — web application and UI.
- `service-academic` — schedules and other academic domain operations.
- `service-schedule-parser` — provider adapters that discover and parse published schedule PDFs.
- `service-integration` — runnable NATS/PostgreSQL starter for adapters and synchronization with external systems.
- `service-university` — runnable NATS/PostgreSQL starter for university reference data.

Each service is an independent Node.js application with its own `package.json`, configuration, and Dockerfile. Run package commands from that service's directory. Keep local secrets in `.env`; commit only `.env.example` templates.

Shared engineering rules are in [`codex/rules/`](codex/rules/).

Run the frontend, backend, Academic, Schedule Parser, University and Integration services with `docker compose` from `UniFlow-backend/`. Copy `.env.example` to `.env` first. The Compose stack uses one PostgreSQL container with separate databases and service users for Academic, University and Integration. The University and Integration starters currently expose only versioned NATS health operations.
