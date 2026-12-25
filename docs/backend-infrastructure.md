# Backend: инфраструктура и потоки данных

Документ описывает устройство backend по текущему коду и Compose-конфигурации репозитория. Он фиксирует границы сервисов, хранилища, сетевые контракты и основные маршруты данных. Это описание локальной конфигурации; фактические параметры production окружения могут отличаться.

## Схема компонентов

```mermaid
flowchart LR
    Client[HTTP клиент]
    Nginx[api-proxy / Nginx]
    Core[UniFlow Backend\nHTTP API и оркестрация]
    MySQL[(MySQL\nCore данные)]
    NATS[(NATS\nrequest/reply)]
    Academic[service-academic\nрасписание и обучение]
    University[service-university\nсправочник ВятГУ]
    Integration[service-integration\nимпорт и интеграции]
    Parser[service-schedule-parser]
    PGAcademic[(PostgreSQL\nAcademic DB)]
    PGUniversity[(PostgreSQL\nUniversity DB)]
    PGIntegration[(PostgreSQL\nIntegration DB)]
    S3[(S3 совместимое хранилище)]
    VyatSU[Публичные данные ВятГУ\nстраница и PDF расписания]

    Client -->|HTTP /api/*| Nginx
    Nginx --> Core
    Core --> MySQL
    Core <-->|NATS команды| NATS
    Academic <-->|NATS| NATS
    University <-->|NATS| NATS
    Integration <-->|NATS| NATS
    Parser <-->|NATS| NATS
    Academic --> PGAcademic
    University --> PGUniversity
    Integration --> PGIntegration
    Core <-->|файлы импорта и шаблон| S3
    Integration <-->|XLSX объект| S3
    Parser -->|получение страницы и PDF| VyatSU
```

Все внутренние сервисы работают как самостоятельные процессы. Core Backend предоставляет HTTP API и использует NATS как клиент к сервисам-владельцам данных. Сервисы не подключаются к чужим базам напрямую.

## Сервисы и владение данными

| Компонент | Ответственность | Хранилище / интерфейс |
| --- | --- | --- |
| `UniFlow-backend` (Core) | HTTP API, пользовательские сессии и локальные данные приложения; авторизация запросов; оркестрация операций, использующих несколько сервисов | MySQL; NATS-клиент; S3 клиент для файлов импорта и шаблона |
| `service-academic` | Расписание приложения, аудитории и переопределения; курсы, материалы, задания, варианты, сдачи, оценки и посещаемость | Отдельная PostgreSQL база; NATS request/reply; собственный cron импорта расписания |
| `service-university` | Официальный справочник: факультеты, программы, периоды, дисциплины, группы, люди, членства, назначения преподавателей и импортированный снимок расписания | Отдельная PostgreSQL база; NATS request/reply |
| `service-integration` | Импорт и идемпотентность, преобразование внешних данных, адаптеры провайдеров и подготовка экспортных форматов | Отдельная PostgreSQL база; NATS request/reply; S3 для временного XLSX и шаблона; также сохраняет legacy HTTP API на порту 3002 |
| `service-schedule-parser` | Поиск расписаний групп и разбор PDF расписания ВятГУ в формат Academic | NATS request/reply; в Compose отдельная база не настроена |

У каждой PostgreSQL базы собственный пользователь. Контейнер PostgreSQL общий, но `init-databases.sh` при первичной инициализации создает отдельные базы и роли для Academic, University и Integration. Миграции этих сервисов запускаются отдельно. Backend использует отдельный MySQL контейнер.

University владеет исходным каталогом. Academic владеет данными расписания, которыми пользуется приложение: Integration направляет туда расписание при синхронизации, а Parser напрямую возвращает результаты Academic по NATS. Backend владеет локальными аккаунтами/сессиями приложения и выполняет прикладную оркестрацию, но не читает таблицы соседних сервисов.

## Внутренние контракты и безопасность

- Сервисы общаются через NATS request/reply. Сообщение кодируется как JSON; успешный ответ сервиса имеет envelope `{ data }`, ошибка — `{ error }`. Контракты описываются OpenAPI YAML рядом с сервисом и проверяются подписчиком при обработке.
- Подключение к NATS использует отдельные учётные данные для Backend, Academic, University, Integration и Parser. `infrastructure/nats/nats.conf` ограничивает публикацию и подписку конкретными subjects; `_INBOX.>` и разрешение ответов нужны для request/reply.
- Субъекты версионированы по домену и операции, например `academic.schedule.v1.getRange`, `university.catalog.v1.importBatch`, `integration.imports.v1.create` и `scheduleParser.v1.parseGroupSchedules`.
- Backend прокидывает `requestId` в контекст NATS. Внутренние операции Integration → Backend, которым нужен пользовательский контекст, используют подписанный короткоживущий assertion с ограниченным scope.
- Внешние маршруты импорта, шаблона, посещаемости и provider identity защищены Integration bearer token. Внутренние HTTP маршруты Backend для Integration проверяют HMAC assertion. NATS ACL остаются отдельным сетевым барьером.
- Backend имеет `/internal/health` (проверяет MySQL и NATS) и `/internal/metrics`. В Compose healthcheck сервисов вызывает их собственные проверки. Метрики Backend хранятся в памяти процесса.

## Основные потоки данных

### Запросы приложения

1. HTTP клиент вызывает путь `/api/...`; Nginx `api-proxy` пересылает только `/api/` в `app:3001`. Остальные пути через этот proxy получают 404.
2. Core выполняет валидацию запроса по OpenAPI, проверяет JWT/пользовательскую сессию для защищённых маршрутов и вызывает controller.
3. Данные, принадлежащие Core, читаются из MySQL. Для расписания, обучения, посещаемости и каталога Core вызывает нужный NATS subject через репозиторий соответствующего сервиса.
4. Core возвращает HTTP ответ клиенту. Низкоуровневые NATS ошибки отображаются в сервисные/таймаут HTTP ошибки; доменные ошибки маппятся по error code.

### JSON импорт каталога

1. Клиент отправляет `POST /api/integration/v1/imports` с bearer token, данными набора и ключом идемпотентности.
2. Core передает команду `integration.imports.v1.create` сервису Integration.
3. Integration проверяет схему, source/dataset и идемпотентность, сохраняет результат импорта и передает данные владельцам доменов через их контракты.
4. University применяет справочные наборы транзакционно. Изменения групп и членств Integration также отражает в Backend для связанных аккаунтов. Импорт расписания заменяет заданные группу и диапазон в University и Academic.
5. Результат возвращается через NATS в Core и далее HTTP клиенту. Запрос статуса `GET /api/integration/v1/imports/{importId}` также проходит через Core к `integration.imports.v1.get`.

Наборы имеют порядок зависимостей: факультеты; программы/периоды/дисциплины; группы; люди; членства; назначения; расписание. Повторный запрос с тем же ключом идемпотентности возвращает сохранённый результат для той же операции.

### XLSX импорт каталога

1. Клиент отправляет XLSX в `POST /api/integration/v1/imports/excel` с bearer token и `Idempotency-Key`.
2. Core принимает multipart в память, проверяет тип, предел HTTP загрузчика 10 МБ, собственный лимит XLSX 5 МБ и формат ключа идемпотентности.
3. Core кладет файл в S3 по случайному ключу `integration/transient/imports/{uuid}.xlsx` и передает ключ и idempotency key в `integration.imports.v1.importExcel`.
4. Integration проверяет допустимый префикс, скачивает и разбирает книгу, после обработки удаляет временный объект в `finally`. Lifecycle правило с истечением через сутки рекомендуется как уборка после аварийного прерывания worker; само правило настраивается в S3, а не в Compose.
5. Дальнейшая проверка и синхронизация наборов выполняется по тем же владельцам данных, что и для JSON импорта.

### Шаблон каталога

`GET /api/integration/v1/templates/catalog.xlsx` вызывает у Integration `integration.templates.v1.getObject`, получает метаданные стабильного ключа `integration/templates/catalog.xlsx`, затем Core скачивает объект из S3 и возвращает файл. Операция получения файла требует того же bearer token.

### Экспорт посещаемости

1. Клиент вызывает `GET /api/integration/v1/attendance` с диапазоном, группой и страницей.
2. Core запрашивает у Academic страницу записей посещаемости, подписывая assertion с scope `academic:attendance:export`.
3. Core сопоставляет локальные user IDs с внешними ID людей ВятГУ.
4. Core передает страницу и сопоставления Integration через `integration.attendance.v1.formatExport`. Integration формирует внешнюю структуру и возвращает её Core.

### Привязка внешней identity

Маршруты Core `POST /api/bot/v1/identities/claim` и `/authenticate` принимают provider launch data. Core проверяет подпись и свежесть данных, извлекает provider-scoped user ID и вызывает собственную операцию через NATS (`backend.identities.v1.claim` или `.authenticate`); далее Backend проверяет/сохраняет связь с локальным аккаунтом. Сырой одноразовый код привязки не сохраняется — в Core попадает keyed verifier. В legacy Integration HTTP API тоже есть маршруты identity: там Integration выполняет проверку провайдера и вызывает те же Backend NATS операции.

### Обновление расписания из открытого источника

1. Academic запускает задачу `importGroupSchedules` по cron `0 0 * * *` в `APP_TIMEZONE`. Перед выполнением транзакция берет PostgreSQL advisory lock, поэтому параллельные реплики не импортируют одну задачу одновременно.
2. Academic запрашивает у Parser страницы групп и небольшие пакеты PDF через `scheduleParser.v1.listGroupSchedules` и `scheduleParser.v1.parseGroupSchedules`.
3. Parser получает публичную страницу расписания ВятГУ, выбирает PDF для группы и преобразует строки расписания в структурированные уроки.
4. Academic атомарно заменяет записи конкретной группы и диапазона. Ошибка одной группы логируется отдельно; старые данные для неуспешной обработки не удаляются.

## Compose и доступность портов

`docker-compose.yml` описывает локальный стек: NATS, MySQL, PostgreSQL, Core Backend, Nginx API proxy, Academic, University, Integration, Parser и отдельные контейнеры документации OpenAPI. Сервисы перезапускаются по `unless-stopped`; зависимости БД и NATS заданы через healthcheck. Compose project name — `uniflow-backend`.

В базовой конфигурации опубликованы порты NATS 4222, Backend 3001, API proxy 8083, Integration HTTP 3002 и страницы документации 8081/8082/8089. Порты БД не публикуются наружу. `docker-compose.prod.yml` убирает публикацию внутренних портов и выставляет через `api-proxy` 80/443. Для него нужны внешние `NGINX_PROD_CONF` и `NGINX_PROD_CERTS`; TLS конфиг и сертификаты в репозитории не содержатся.

Production overlay также выключает внешний порт Integration. Поэтому его можно применять после переноса внешних потребителей с legacy HTTP Integration API на маршруты Core. Сама конфигурация не меняет потребителей и не подтверждает, что миграция завершена.

Основные команды Makefile: `make up`, `make down`, `make logs`, `make migrate`, `make openapi`. `make migrate` запускает миграции Core, Academic, University и Integration отдельно. Тесты в рамках подготовки этого документа не запускались.

## Границы и текущие ограничения

- Integration HTTP API и публикация порта 3002 сохранены для совместимости; наличие legacy маршрутов не означает, что внешний трафик уже переведен на Core.
- `x-public` в OpenAPI выбирает операции для публичной спецификации. Это не отключает runtime авторизацию: Excel импорт и скачивание шаблона по-прежнему требуют bearer token.
- `/internal/health` и `/internal/metrics` не проксируются API Nginx; production overlay также не публикует напрямую порт Core.
- NATS, СУБД и S3 требуют настройки секретов через окружение. Значения секретов в документации не приводятся.
- Состав контейнеров описывает локальный Compose файл. Фактические адреса, секреты, S3 lifecycle политика и production Nginx конфигурация управляются отдельно и этим документом не проверяются.

### HTTP 413 при загрузке материалов

В production файл `NGINX_PROD_CONF` заменяет `infrastructure/nginx/backend.conf`. Проверьте активные конфиги через `sudo nginx -T` на внешнем прокси Timeweb и `nginx -T` внутри api-proxy. В error.log ищите `client intended to send too large body` для POST /api/study/v1/materials.

На каждом уровне в HTTPS server скопируйте действующий location для /api/ со всеми его заголовками, проверками доступа и proxy_pass. Для копии задайте точное совпадение `location = /api/study/v1/materials` и следующие параметры (замените имеющиеся значения). Если proxy_pass содержит путь, сохраните маршрутизацию полного URI загрузки.

```nginx
client_max_body_size 501m;
proxy_http_version 1.1;
proxy_request_buffering off;
proxy_send_timeout 300s;
proxy_read_timeout 300s;
```

Проверьте `nginx -t` и выполните `nginx -s reload` на изменённых узлах. Проверьте публичный маршрут без токена. Ожидается 401 вместо 413, затем проверьте реальное фото в помощнике.

```sh
head -c 3000000 /dev/zero | curl -sS -o /dev/null -w '%{http_code}\n' \
  -F 'file=@-;filename=test.jpg;type=image/jpeg' https://app-hs.dcmail.ru/api/study/v1/materials
```
