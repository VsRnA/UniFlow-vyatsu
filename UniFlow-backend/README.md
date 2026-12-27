# UniFlow backend

## Запуск в Docker

Из корня репозитория:

```sh
cp .env.example .env
make up
make logs
```

Frontend доступен на порту `FRONTEND_PORT` (по умолчанию 8080), документация Backend API — на http://localhost:8081, Integration API — на http://localhost:8082. Пользовательский API слушает `HTTP_PORT` (по умолчанию 3001), интеграционный API ВятГУ — `INTEGRATION_API_PORT` (по умолчанию 3002). HTTPS reverse proxy фронтенда направляет `app-hs.dcmail.ru` на порт 8080.

## Логи сервисов

Для просмотра последних событий используйте `docker compose logs --tail=100 app service-academic service-integration`. Для продолжения вывода добавьте `-f`.

## Настройки

Root Compose reads the root `.env`. PostgreSQL provisions separate databases and users for Academic, University and Integration; their data and permissions remain isolated. NATS uses per-service users/passwords with subject-level ACLs; replace each NATS password independently. `INTEGRATION_API_TOKEN` authenticates VyatSU clients; `INTEGRATION_SERVICE_CONTEXT_SECRET` signs short-lived internal compatibility requests. `CLAIM_CODE_PEPPER` is shared by Backend and Integration for claim-code verifier generation. Backend S3 settings use `TIMEWEB_*`; keep those credentials only in the local `.env`. Academic imports schedule pages nightly at 00:00 in `APP_TIMEZONE`, then replaces only successfully parsed ranges; `ACADEMIC_CRON_ENABLE` controls that job.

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

Gateway использует официальный пакет `nats` и находится в `src/infrastructure/nats.js`. Соединение запускается только при заполненном `NATS_HOST`; адрес, порт, имя пользователя, пароль и имя очереди задаются через `NATS_HOST`, `NATS_PORT`, `NATS_USER`, `NATS_PASSWORD` и `NATS_QUEUE_NAME`. NATS ACL ограничивает публикацию и подписку конкретными subjects каждого сервиса; для request/reply разрешены ответы в inbox вызывающего клиента.

Gateway предоставляет `publish(subject, payload)`, `request(subject, payload, { timeout })` и `subscribe(subject, handler, { queueName, synchronous })`. HTTP request id и пользовательский контекст переносятся через `AsyncLocalStorage` в NATS payload. Для регистрации Backend-команд Integration используется схема `src/docs/nats/openapi.yml` и `subscribeNatsRoutes` из `src/infrastructure/natsSubscribe.js`; входные сообщения передаются handler как `{ payload, query, context, headers }`, ответы request/reply оборачиваются в `{ data }`, ошибки — в `{ error }`. NATS timeout возвращается через HTTP как 504, отсутствие доступного сервиса — как 503.

HTTP-контракты маршрутов Backend описываются в `src/docs/openapi.yml`; `src/docs/rest/paths`, `src/docs/internal/paths` и `src/docs/rest/components` содержат подключаемые модули. `npm run openapi:validate` проверяет разрешение ссылок и уникальность `operationId`, `npm run openapi:build` собирает `src/docs/dist/openapi.dev.json` и `src/docs/dist/openapi.public.json`. Public включает только операции с `x-public: true`.

`GET /docs/dev` и `/docs/dev/openapi.json` требуют пользовательский JWT. `GET /docs/public` и `/docs/public/openapi.json` доступны без аутентификации; из Public исключены все методы без `x-public: true`.

Excel импорт принимает raw XLSX до 5 МБ и сохраняет его под UUID-ключом `integration/transient/imports/`; Integration удаляет файл после обработки, а lifecycle policy удаляет оставшиеся временные объекты через сутки. Шаблон хранится по фиксированному ключу `integration/templates/catalog.xlsx`, и Backend отдаёт его содержимое с безопасным именем файла.

HTTP и NATS завершают каждый запрос JSON-логом с requestId, стабильным operationId/subject, статусом, длительностью и кодом ошибки без записи payload или токенов. Накопительные счётчики запросов, ошибок, timeout и длительности находятся в памяти процесса и доступны на `/internal/metrics`; Nginx не проксирует этот путь, а production Compose не публикует порт Backend. Счётчики сбрасываются при перезапуске процесса.

В Compose запускаются NATS, MySQL, PostgreSQL, backend и `../service-academic`. Оба сервиса применяют миграции при старте контейнера. NATS доступен контейнерам по адресу `nats:4222` и локальной машине на `localhost:4222`.

## Уведомления

Перед обновлением backend примените миграции MySQL (`npm run migrate`) и обновите правила из `infrastructure/nats/nats.conf`. Обновите также service-academic и service-university. Сервис расписания вызывает `backend.notices.v1.schedule` при изменении пар или замене аудитории. Неизменившийся импорт не создаёт уведомлений.

Backend каждые пять минут запрашивает `academic.assignments.v1.deadlines` и проверяет нетренировочные тесты. В последние 24 часа до сдачи студент получает одно напоминание на срок. Учитываются последняя сдача, оценка и индивидуальный срок доработки. При переносе срока напоминание может прийти снова. Уникальный индекс в student_notices предотвращает повторную запись при одновременной работе нескольких экземпляров backend.

Уведомления о публикации мероприятия используют категорию events. При создании объявления передайте карточку с заполненным card.eventDescription. Персональные материалы видят только их получатели. Сдачи адресованы преподавателю курса, решения и оценки — автору работы.

Каналы и категории в настройках управляют внешней доставкой. Во внешнее сообщение попадает только категория. Если отправка для одного канала не удалась, обработка остальных продолжается. Запись после межсервисного изменения и внешняя отправка выполняются без гарантии повторной доставки. Ошибка уведомления не отменяет сохранённую работу или оценку.
