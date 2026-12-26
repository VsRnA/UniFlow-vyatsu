ifeq ($(COMPOSE_PROJECT_NAME),uniflow-demo)
export COMPOSE_FILE := docker-compose.yml:infrastructure/demo/compose.yml
up migrate: infrastructure/demo/.env infrastructure/demo/vk/.env
endif

.PHONY: up down restart logs migrate openapi

up:
	docker compose up -d --build

down:
	docker compose down

restart:
	docker compose restart

logs:
	docker compose logs -f --tail=100

migrate:
	docker compose run --rm app npm run migrate
	docker compose run --rm service-academic npm run db:migrate
	docker compose run --rm service-university npm run db:migrate
	docker compose run --rm service-integration npm run db:migrate

openapi:
	docker compose run --rm openapi-builder

.PHONY: seed-demo
seed-demo:
	node infrastructure/demo/seed.mjs

infrastructure/demo/.env:
	node -e "require('node:fs').writeFileSync('$@','JWT_SECRET='+require('node:crypto').randomBytes(48).toString('hex')+'\n',{flag:'wx',mode:0o600})"

.PHONY: check-demo
check-demo:
	@test "$(COMPOSE_PROJECT_NAME)" = uniflow-demo
	docker compose exec -T app node --input-type=module < infrastructure/demo/check.mjs

.PHONY: check-demo-write
check-demo-write:
	@test "$(COMPOSE_PROJECT_NAME)" = uniflow-demo
	docker compose exec -T -e DEMO_WRITE_CHECK=1 app node --input-type=module < infrastructure/demo/check.mjs

infrastructure/demo/vk/.env:
	mkdir -p infrastructure/demo/vk
	node -e "require('node:fs').writeFileSync('$@','VK_APP_SECRET='+require('node:crypto').randomBytes(48).toString('hex')+'\n',{flag:'wx',mode:0o600})"

.PHONY: demo-login
demo-login:
	@test "$(COMPOSE_PROJECT_NAME)" = uniflow-demo
	node infrastructure/demo/launch.mjs
