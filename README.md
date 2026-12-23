# UniFlow

Monorepo for UniFlow backend services.

## Projects

- `UniFlow-backend` — shared API, authentication, user and role management.
- `UniFlow-frontend` — web application and UI.
- `service-academic` — schedules and other academic domain operations.
- `service-schedule-parser` — provider adapters that discover and parse published schedule PDFs.
- `service-integration` — public integration API, adapters and synchronization state.
- `service-university` — normalized university reference data and imported people.

Each service is an independent Node.js application with its own `package.json`, configuration, and Dockerfile. Run package commands from that service's directory. Keep local secrets in `.env`; commit only `.env.example` templates.

Shared engineering rules are in [`codex/rules/`](codex/rules/).

Run the frontend, backend, Academic, Schedule Parser, University and Integration services with `docker compose` from `UniFlow-backend/`. Copy `.env.example` to `.env` first. The Compose stack uses one PostgreSQL container with separate databases and service users for Academic, University and Integration. The frontend is on port 8080, Backend API docs on 8081, and standalone Integration API docs on 8082. Integration exposes its versioned API on port 3002. The first implemented import is a people and claim-code batch; additional university datasets and exports are being added in phases.
