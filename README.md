# UniFlow

Monorepo for UniFlow backend services.

## Projects

- `UniFlow-backend` — shared API, authentication, user and role management.
- `UniFlow-frontend` — web application and UI.
- `service-academic` — schedules and other academic domain operations.
- `service-integration` — adapters and synchronization with external systems.
- `service-university` — university structure and information services.

Each service is an independent Node.js application with its own `package.json`, configuration, and Dockerfile. Run package commands from that service's directory. Keep local secrets in `.env`; commit only `.env.example` templates.

Shared engineering rules are in [`codex/rules/`](codex/rules/).
