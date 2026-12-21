# UniFlow backend

## Запуск в Docker

Из каталога `UniFlow-backend`:

```sh
docker compose up --build -d
docker compose logs -f app
```

API доступен на порту `HTTP_PORT` (по умолчанию 3001), документация RapiDoc на http://localhost:8080.

Compose читает локальный `.env`. В нём уже сгенерированы секреты JWT и MySQL. Для нового окружения можно скопировать `.env.example` и заменить значения секретов. S3 пока не настроен, заполните `TIMEWEB_*` при подключении хранилища.

При запуске контейнер ожидает готовности MySQL, применяет миграции из `migrations` и запускает сервер. Имена выполненных миграций хранятся в `schema_migrations`. Создавайте миграции командой `npx sequelize migration:generate --name название`; CLI использует `.sequelizerc` и настройки из `config/sequelize-cli.cjs`. Файлы миграций используют CommonJS с методами `up(queryInterface)` и `down(queryInterface)`. Для применения используйте `npx sequelize db:migrate`, для просмотра статуса — `npx sequelize db:migrate:status`, для отката последней миграции — `npx sequelize db:migrate:undo`. Откат может удалить данные. MySQL автоматически фиксирует DDL, поэтому транзакция не гарантирует откат изменения структуры.

## Создание пользователя

`POST /api/user/v1` принимает JSON:

```json
{
  "email": "user@example.com",
  "password": "example-password",
  "firstName": "Иван",
  "lastName": "Иванов"
}
```

`middleName` необязателен. Пароль должен содержать минимум 8 символов и занимать не более 72 байт в UTF-8. Сервер сохраняет хеш bcrypt и назначает роль `user`.

Ответы: 200 при создании, 400 при ошибке ввода, 409 при повторном email.

После установки зависимостей вне Docker для локального запуска укажите доступный адрес MySQL в `.env`, затем выполните `npm run migrate` и `npm start`.

## NATS

Gateway использует официальный пакет `nats` и находится в `src/infrastructure/nats.js`. Соединение запускается только при заполненном `NATS_HOST`; адрес, порт, токен и имя очереди задаются через `NATS_HOST`, `NATS_PORT`, `NATS_TOKEN` и `NATS_QUEUE_NAME`.

Gateway предоставляет `publish(subject, payload)`, `request(subject, payload, { timeout })` и `subscribe(subject, handler, { queueName, synchronus })`. HTTP request id и пользовательский контекст переносятся через `AsyncLocalStorage` в NATS payload. Для регистрации операций по OpenAPI-style описаниям используется `subscribeNatsRoutes` из `src/infrastructure/natsSubscribe.js`; входные сообщения передаются handler как `{ payload, query, context, headers }`, ответы request/reply оборачиваются в `{ data }`, ошибки — в `{ error }`.

В Compose запускаются NATS, backend и `../service-academic`. Для проверки взаимодействия поднимите проект командой `docker compose up --build -d`, затем выполните `curl http://localhost:3001/api/academic/v1/schedule/today`. HTTP-запрос проходит через backend, repository отправляет NATS request на `academic.schedule.v1.getToday`, а academic-сервис регистрирует operation из `schemas/nats/openapi.yml` через `operations/schedule.js` и возвращает расписание по reply subject. Подключение настраивается через `NATS_HOST`, `NATS_PORT`, `NATS_TOKEN` и `NATS_QUEUE_NAME`. NATS доступен контейнерам по адресу `nats:4222` и локальной машине на `localhost:4222`.
