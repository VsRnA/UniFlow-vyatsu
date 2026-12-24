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

Run the frontend, backend, Academic, Schedule Parser, University and Integration services with `docker compose` from `UniFlow-backend/`. Copy `.env.example` to `.env` first. The Compose stack uses one PostgreSQL container with separate databases and service users for Academic, University and Integration. The frontend is on port 8080, Backend API docs on 8081, and standalone Integration API docs on 8082. Integration exposes its versioned API on port 3002.

## Обновление и первая загрузка ВятГУ

Обновите сервисы вместе. Из каталога `UniFlow-backend` выполните `docker compose up -d --build --remove-orphans` в том же Compose-проекте, если все неописанные контейнеры этого проекта можно удалить. Иначе остановите только старые контейнеры мониторинга отдельно. Тома данных сохраняются. Academic применяет миграцию `20261224180000-addCourseExternalId.js` при старте. Сохраните серверный .env и проверьте настройки S3, бота и общих секретов.

1. Через [Integration](service-integration/README.md) загрузите факультеты, программы, учебные периоды, дисциплины, группы, людей и членства. Для Excel оставьте листы назначений и расписания пустыми на первом этапе. Укажите уникальные одноразовые коды и будущий срок действия для студента и преподавателя. Для преподавателя нужны employee в people и teacher в memberships активной группы.
2. Передайте каждому участнику его код отдельно. Преподаватель должен войти через бота до импорта назначений. Выберите подтверждённую группу в профиле.
3. Загрузите teaching-assignments, затем schedule. Для новой загрузки используйте новый Idempotency-Key. Укажите assignmentExternalId у занятий с посещаемостью. Имя в teacher служит только для отображения. Повторный импорт с тем же externalId обновляет курс, перенос в другую группу требует нового назначения. При смене преподавателя повторно загрузите и расписание.
4. На сервере проверьте с двух аккаунтов публикацию задания, выбор варианта, отправку PDF или DOCX, открытие файла, проверку работы и выставление балла. Решение по работе и оценка сохраняются отдельно. После повторного входа проверьте видимость результата у студента.
5. Откройте отметку на сегодняшнем занятии, сфотографируйте QR-код из аккаунта студента, обновите список у преподавателя, закройте сессию и запросите выгрузку посещаемости. История показывает последние 100 сессий преподавателя или отметок студента. Импорт отклоняет замену занятия с журналом, если изменились время, предмет, подгруппа или преподаватель.

До проверки на сервере сквозная работа с провайдерами и хранилищем остаётся неподтверждённой.
