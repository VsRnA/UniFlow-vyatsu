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
