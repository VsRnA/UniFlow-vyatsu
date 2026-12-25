# UniFlow

Monorepo for UniFlow backend services.

[План рефакторинга инфраструктуры и API](REFACTOR_PLAN.md)

## Projects

- `UniFlow-backend` — shared API, authentication, user and role management.
- `UniFlow-frontend` — web application and UI.
- `service-academic` — schedules and other academic domain operations.
- `service-schedule-parser` — provider adapters that discover and parse published schedule PDFs.
- `service-integration` — public integration API, adapters and synchronization state.
- `service-university` — normalized university reference data and imported people.

Each service is an independent Node.js application with its own `package.json`, configuration, and Dockerfile. Run package commands from that service's directory. Keep local secrets in `.env`; commit only `.env.example` templates.

Shared engineering rules are in [`codex/rules/`](codex/rules/).

Run the stack from the repository root. Copy [`.env.example`](.env.example) to `.env`, replace its placeholders, then use `make up`, `make down`, `make restart`, and `make logs`. The root Compose file uses one PostgreSQL container with separate databases and service users for Academic, University and Integration. The development API proxy listens on port 8083 and forwards `/api/` to Backend; Integration's legacy API remains on port 3002 during migration.

For production, combine `docker-compose.yml` with `docker-compose.prod.yml` after external callers have moved to Backend, and provide `NGINX_PROD_CONF` and `NGINX_PROD_CERTS`. The externally managed Nginx config must terminate TLS, redirect HTTP to HTTPS, and proxy only `/api/` to Backend. Internal service ports are not published by the production override; the legacy Integration HTTP port therefore will no longer be reachable externally.

## Обновление и первая загрузка ВятГУ

Обновите сервисы вместе. Из каталога `UniFlow-backend` выполните `docker compose up -d --build --remove-orphans` в том же Compose-проекте, если все неописанные контейнеры этого проекта можно удалить. Иначе остановите только старые контейнеры мониторинга отдельно. Тома данных сохраняются. Academic применяет миграцию `20261224180000-addCourseExternalId.js` при старте. Сохраните серверный .env и проверьте настройки S3, бота и общих секретов.

1. Через [Integration](service-integration/README.md) загрузите факультеты, программы, учебные периоды, дисциплины, группы, людей и членства. Для Excel оставьте листы назначений и расписания пустыми на первом этапе. Укажите уникальные одноразовые коды и будущий срок действия для студента и преподавателя. Для преподавателя нужны employee в people и teacher в memberships активной группы.
2. Передайте каждому участнику его код отдельно. Преподаватель должен войти через бота до импорта назначений. Выберите подтверждённую группу в профиле.
3. Загрузите teaching-assignments, затем schedule. Для новой загрузки используйте новый Idempotency-Key. Укажите assignmentExternalId у занятий с посещаемостью. Имя в teacher служит только для отображения. Повторный импорт с тем же externalId обновляет курс, перенос в другую группу требует нового назначения. При смене преподавателя повторно загрузите и расписание.
4. На сервере проверьте с двух аккаунтов публикацию задания, выбор варианта, отправку PDF или DOCX, открытие файла, проверку работы и выставление балла. Решение по работе и оценка сохраняются отдельно. После повторного входа проверьте видимость результата у студента.
5. Откройте отметку на сегодняшнем занятии, сфотографируйте QR-код из аккаунта студента, обновите список у преподавателя, закройте сессию и запросите выгрузку посещаемости. История показывает последние 100 сессий преподавателя или отметок студента. Импорт отклоняет замену занятия с журналом, если изменились время, предмет, подгруппа или преподаватель.

До проверки на сервере сквозная работа с провайдерами и хранилищем остаётся неподтверждённой.

## Проверка студенческого приложения на локальном стенде

Нужны Node.js 22.18+, Docker Compose с поддержкой `!override` и заполненный корневой `.env` по образцу `.env.example`. Используйте отдельные локальные секреты. Из корня репозитория в одном терминале выполните

```sh
export COMPOSE_PROJECT_NAME=uniflow-demo
make up
make migrate
make seed-demo
make check-demo
make demo-login
```

Команда `make seed-demo` печатает одноразовые коды на 24 часа. Повторный запуск обновляет неизрасходованные коды. Команда `make demo-login` создаёт ссылки на локальный фронтенд для четырёх тестовых запусков VK. Ссылки действуют пять минут. Откройте ссылку нужной роли на этом компьютере, при первой привязке введите её почту и код. Для следующего входа достаточно новой ссылки. Коды, ссылки и логи доступа остаются локальными. Для двух ролей используйте разные вкладки.

| Почта | Ожидаемый результат |
| --- | --- |
| anna@demo.example.org | Анна из ИТ-21, три курса, замена аудитории по алгоритмам на 215, отчёт и 8 баллов за лабораторную № 3 |
| teacher@demo.example.org | Ольга Смирнова, выдача QR, проверка работ и выставление оценок |
| leader@demo.example.org | Староста ИТ-21, список группы в профиле и переключение на роль студента ИТ-22 |
| control@demo.example.org | Студент ИТ-22 без доступа к курсам ИТ-21 |

На свежем стенде `make check-demo-write` выбирает вариант лабораторной № 4, отправляет PDF от Анны и ставит 9 баллов от преподавателя. При наличии сдачи этот шаг пропускается. Команда также временно меняет аудиторию первой пары, открывает и закрывает перекличку, проверяет повторную и запоздалую отметку. Запускайте её до ручных изменений на стенде. Для проверки сохранности повторите `make seed-demo` и `make check-demo`. Для остановки используйте `make down` в том же терминале. Тома сохраняются.

По умолчанию используется сегодняшний день в Кирове. На чистом стенде можно задать `DEMO_DATE=2026-12-26 make seed-demo`. Для переноса расписания и сроков открытых заданий на сегодня выполните `DEMO_REFRESH=1 make seed-demo`. Старые занятия сохраняются для истории. Для новой привязки уже использованного профиля есть явная команда `DEMO_REISSUE=anna make seed-demo`. Она сохраняет ранее созданные связи.

Тестовый Compose использует отдельные базы и тома, локальный эмулятор S3 и сгенерированные ключи JWT и VK в игнорируемых файлах. Плановый импорт выключен. Эмулятор предназначен только для вымышленных данных на этом компьютере. Ссылки на файлы ведут на 127.0.0.1:14569. На физическом телефоне требуется доступное для устройства хранилище. В обычном запуске приложения и в production загрузчики и тестовый провайдер не запускаются.

### Контракты первого релиза

Фронтенд использует одну сессию и заголовок `Authorization: JWT …`. Vite и Nginx фронтенда направляют `/api/bot/v1/` в service-integration, остальные запросы в UniFlow-backend. Формат успеха — JSON с `data`, ошибки — `error.message`. При 401 приложение сбрасывает сессию, при 403 показывает отказ. Ошибки сети допускают повторную загрузку. Отправка работы требует явного действия. Полные схемы находятся в [OpenAPI](UniFlow-backend/src/docs/openapi.yml) и [контракте academic](service-academic/schemas/nats/openapi.yml).

| Действие | Запрос относительно /api | Доступ и результат |
| --- | --- | --- |
| Первичный и повторный вход | POST bot/v1/identities/claim и authenticate, provider и launchData, для claim также email и claimCode | Подписанный запуск, JWT. При неверном коде или истёкшей подписи вход отклоняется |
| Профиль и выбор группы | GET users/v1/me и me/groups, PUT users/v1/me/selected-group с groupId | Собственный профиль, членства и сохранённая группа |
| Календарь | GET academic/v1/schedule с groupCode, from, to | Публичное расписание с учётом замены, неделя с понедельника по воскресенье включительно |
| Курсы | GET academic/v1/courses с groupCode и courses/{id}/{materials,announcements,assignments} | Член группы. Один запрос заданий на курс. Последняя попытка и последняя оценка пользователя вычисляются независимо в service-academic |
| Сдача | GET academic/v1/assignments/{id}/variants, POST variant-selection с variantId и submissions с multipart-полем file | Студент или староста. PDF или DOCX. При конфликте вместимости или срока сервер возвращает 409 |
| Проверка | GET submissions/me и grades/me внутри задания, GET academic/v1/submissions/{id}/file, POST grades с userId, resultType и результатом | Собственные результаты студента, преподаватель курса видит сдачи без /me и выставляет оценку. Ссылка на файл действует 300 секунд |
| Перекличка | POST academic/v1/schedule/{id}/attendance, POST academic/v1/attendance/sessions/{id}/claim с token, GET academic/v1/attendance/history с groupCode | Преподаватель открывает сессию. Студент подтверждает QR. До 100 записей. includeOpen=true добавляет текущие сессии без раскрытия токена. Закрытая сессия возвращает 409 |
| Объявления и чат | GET announcements/v1, POST assistant/v1/chat с query и limit | Доступные объявления и ответ помощника. Для ответа нужен работающий сервис помощника |

Сначала обновите service-academic, затем UniFlow-backend и фронтенд. Старые клиенты могут опускать includeOpen. При откате сначала верните предыдущий фронтенд. Новых миграций для этих операций нет. Зачётка, тесты, уведомления, апелляции и поддержка остаются за пределами первого релиза.
