# UniFlow backend

## Запуск в Docker

Из каталога `UniFlow-backend`:

```sh
docker compose up --build -d
docker compose logs -f app
```

Frontend доступен на порту `FRONTEND_PORT` (по умолчанию 8080), документация Backend API — на http://localhost:8081, Integration API — на http://localhost:8082. Пользовательский API слушает `HTTP_PORT` (по умолчанию 3001), интеграционный API ВятГУ — `INTEGRATION_API_PORT` (по умолчанию 3002). HTTPS reverse proxy фронтенда направляет `app-hs.dcmail.ru` на порт 8080.

## Логи сервисов

Compose поднимает Grafana, Loki и Grafana Alloy. Alloy автоматически собирает stdout/stderr контейнеров с меткой `com.uniflow.logs=true`; логи можно искать в Grafana через Explore → Loki. Grafana доступна только с локальной машины по `http://localhost:3000` (или `GRAFANA_PORT`), имя пользователя `admin`, пароль задается через `GRAFANA_ADMIN_PASSWORD`. Перед запуском добавьте в локальный `.env` `GRAFANA_ADMIN_PASSWORD` со своим паролем; `.env.example` не содержит этой настройки.

Loki хранит логи семь дней в Docker volume `loki_data`. Данные Grafana и позиции Alloy сохраняются в `grafana_data` и `alloy_data`. Добавление нового контейнера в сбор требует метки `com.uniflow.logs: "true"`. Alloy читает Docker API через `/var/run/docker.sock`; монтирование сокета нужно для обнаружения и чтения логов контейнеров. Доступ к Docker socket дает агенту привилегированный доступ к Docker API, поэтому для production следует использовать ограниченный socket proxy или агент на хосте с минимальными правами.

```sh
docker compose up -d loki alloy grafana
```

Логи приложений пока выводятся обычными строками в stdout/stderr, поэтому поиск по сервису, контейнеру и тексту доступен сразу, а поля уровня/запроса пока не нормализованы во всех сервисах. Для сквозного поиска используйте существующий `requestId` там, где он присутствует в сообщении лога.

Compose читает `UniFlow-backend/.env`. Один контейнер PostgreSQL создаёт три отдельные базы и пользователей для сервисов Academic, University и Integration; их данные и права остаются изолированными. `POSTGRES_ADMIN_PASSWORD` задаёт пароль администратора этого контейнера. Сервисные `.env` нужны только при отдельном запуске приложений вне Compose. `NATS_TOKEN` общий для backend и сервисов. `INTEGRATION_API_TOKEN` аутентифицирует клиент ВятГУ; `INTEGRATION_SERVICE_CONTEXT_SECRET` подписывает короткоживущие внутренние команды Integration. `CLAIM_CODE_PEPPER` используется только Integration для HMAC verifier; Backend получает verifier и не получает исходный код. S3 настроен в backend через `TIMEWEB_*`; ключи доступа храните только в локальном `.env`. Academic service каждую ночь в 00:00 по `APP_TIMEZONE` постранично получает группы и PDF у `service-schedule-parser`, затем заменяет расписание для каждого успешно разобранного диапазона. Импорт включается через `ACADEMIC_CRON_ENABLE`.

При запуске контейнер ожидает готовности MySQL, применяет миграции из `migrations` и запускает сервер. Имена выполненных миграций хранятся в `schema_migrations`. Создавайте миграции командой `npx sequelize migration:generate --name название`; CLI использует `.sequelizerc` и настройки из `config/sequelize-cli.cjs`. Файлы миграций используют CommonJS с методами `up(queryInterface)` и `down(queryInterface)`. Для применения используйте `npx sequelize db:migrate`, для просмотра статуса — `npx sequelize db:migrate:status`, для отката последней миграции — `npx sequelize db:migrate:undo`. Откат может удалить данные. MySQL автоматически фиксирует DDL, поэтому транзакция не гарантирует откат изменения структуры.

## Создание пользователя

`POST /api/users/v1` принимает JSON:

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

`POST /api/users/v1/session` принимает email и пароль и возвращает JWT для заголовка `Authorization: JWT <token>`.

После установки зависимостей вне Docker для локального запуска укажите доступный адрес MySQL в `.env`, затем выполните `npm run migrate` и `npm start`.

## Пилотная группа

`GET /api/groups/v1?search=ИТ` находит активные группы для просмотра расписания. Администратор создаёт группу через `POST /api/groups/v1`. Пользователь выбирает группу через `PUT /api/users/v1/me/selected-group`; выбор группы не создаёт членство и сам по себе не даёт доступ к личным учебным данным.

Администратор или преподаватель группы добавляет участника через `POST /api/groups/v1/{groupId}/members` с `userId` и ролью `student`, `teacher` или `leader`. Преподаватель может назначить старосту; староста может добавлять и исключать студентов, но не преподавателей и других старост. Исключённое членство сохраняется со статусом `removed`.

Для ручного назначения администратора создайте обычную учётную запись через `POST /api/users/v1`, затем для выбранного `user_id` задайте primary role и assignment. Выполните в MySQL после миграций:

```sql
SET @user_id = 123;

UPDATE users
SET role_id = (SELECT id FROM user_roles WHERE key_word = 'admin')
WHERE id = @user_id;

INSERT IGNORE INTO user_role_assignments (user_id, user_role_id)
SELECT @user_id, id FROM user_roles WHERE key_word = 'admin';
```

Первый этап использует локальную email/password сессию. Связь с MAX не включена и будет добавлена отдельной интеграцией.

## Расписание

`GET /api/academic/v1/schedule/today?groupCode=GROUP` возвращает расписание группы на сегодня. `GET /api/academic/v1/schedule?groupCode=GROUP&from=2026-09-01&to=2026-09-07` возвращает занятия за диапазон дат. Если данных пока нет, `data` будет пустым массивом.

Расписание хранится в PostgreSQL, которым владеет `service-academic`. NATS-операция `academic.schedule.v1.replaceRange` атомарно заменяет расписание указанной группы в заданном диапазоне; записи за пределами диапазона сохраняются. У каждого занятия обязательны `date`, `startsAt`, `endsAt`, `subject`; `teacher`, `room`, `subgroup`, `sourceId` необязательны. Эта операция является контрактом загрузки данных для адаптера внешнего расписания. Адрес и доступ к внешнему источнику в репозитории пока не заданы.

## NATS

Gateway использует официальный пакет `nats` и находится в `src/infrastructure/nats.js`. Соединение запускается только при заполненном `NATS_HOST`; адрес, порт, токен и имя очереди задаются через `NATS_HOST`, `NATS_PORT`, `NATS_TOKEN` и `NATS_QUEUE_NAME`.

Gateway предоставляет `publish(subject, payload)`, `request(subject, payload, { timeout })` и `subscribe(subject, handler, { queueName, synchronus })`. HTTP request id и пользовательский контекст переносятся через `AsyncLocalStorage` в NATS payload. Для регистрации операций по OpenAPI-style описаниям используется `subscribeNatsRoutes` из `src/infrastructure/natsSubscribe.js`; входные сообщения передаются handler как `{ payload, query, context, headers }`, ответы request/reply оборачиваются в `{ data }`, ошибки — в `{ error }`.

В Compose запускаются NATS, MySQL, PostgreSQL, backend и `../service-academic`. Оба сервиса применяют миграции при старте контейнера. NATS доступен контейнерам по адресу `nats:4222` и локальной машине на `localhost:4222`.
