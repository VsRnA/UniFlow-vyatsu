# UniFlow WebView

Мобильный интерфейс студента и преподавателя на React, TypeScript, Vite и Tailwind CSS.

## Запуск

```sh
npm ci
npm run dev
```

Для доступа с телефона запустите `npm run dev -- --host 0.0.0.0` и откройте адрес компьютера в той же сети.

```sh
npm run build
npm run preview
```

## Сценарии

Вход через бота, подтверждённые группы, расписание, курсы, задания, варианты, сдачи, оценки, материалы, объявления и посещаемость используют API. JWT хранится в sessionStorage. Вход требует подписанных данных запуска. QR-код можно сфотографировать или вставить вручную.

## Структура FSD

```text
src/
  app/          # сборка приложения и глобальные стили
  pages/        # учебные экраны и запросы к API
  widgets/      # экранные блоки профиля и расписания
  features/     # вход через bot identity и выбор учебной группы
  entities/     # типы и запросы пользователя и расписания
  shared/       # HTTP client и общие UI-компоненты
```

Импорты направлены сверху вниз: `app → pages → widgets/features → entities → shared`. Для слайсов используются публичные `index.ts`; код не импортирует реализацию соседнего слайса напрямую. Пока в приложении один маршрут `workspace`, а внутренняя навигация его экранов хранится в состоянии страницы.

## Ссылки на ботов и поддержку

Для экрана входа задайте публичные ссылки в `.env.local` перед запуском Vite или сборкой.

```dotenv
VITE_MAX_BOT_URL=
VITE_VK_BOT_URL=
VITE_TELEGRAM_BOT_URL=
VITE_SUPPORT_URL=
```

Значения попадают в клиентскую сборку. Используйте адреса ботов без токенов. Если адрес отсутствует, при нажатии появится сообщение о ненастроенной ссылке. Вход из WebView по-прежнему использует параметры запуска мессенджера.

## Загрузка главной

После авторизации приложение получает профиль и активные группы через `GET /api/portal/v1/profile`. Главная получает данные через `GET /api/portal/v1/dashboard/student?groupId=…` или `GET /api/portal/v1/dashboard/teacher?groupId=…`. Роль и членство проверяет сервер. Новости подгружаются после сводки. Для уведомлений используется SSE с резервным запросом при задержке первого события.

Срок свежести в памяти сессии составляет 30 минут для настроек профиля, 15 минут для курсов и объявлений, 5 минут для расписания, 4 минуты для материалов со ссылками на скачивание и 1 минуту для сводки, заданий и оценок. После изменений данные обновляются. При повторном запуске профиль и сводка запрашиваются заново. После подтверждения пользователя, группы и роли IndexedDB может показать предварительное расписание на сегодня. Сохраняется одна запись с названиями и идентификаторами курсов, без оценок, сдач, QR, токенов, ФИО и расписания преподавателя. Выход и смена группы очищают запись. При недоступности IndexedDB запуск продолжается через API.

После замены исходных PNG выполните `npm run images` и добавьте обновлённые WebP в сборку. Для проверки используйте `npm run build` и `node --experimental-strip-types --test test/*.test.mjs`.

### Обновление работающего Compose-проекта

Команды рассчитаны на запуск из корня репозитория после обновления кода. Используйте тот же Compose-проект и файл окружения, с которыми запущена БД. Для установки из `UniFlow-backend/docker-compose.yml` с общим `.env` выполните следующий блок. На время пересоздания NATS возможен краткий перерыв связи между сервисами. Пересоздание необходимо, если Docker продолжает видеть прежнюю версию смонтированного файла после обновления репозитория.

```sh
cd UniFlow-backend
(
  set -e
  uniflow_compose() { docker compose --env-file ../.env "$@"; }
  uniflow_compose config --quiet
  uniflow_compose build service-academic app service-integration frontend
  uniflow_compose run --rm --no-deps nats --config /etc/nats/nats.conf -t
  if uniflow_compose exec -T nats grep -q 'academic.courses.v1.dashboard' /etc/nats/nats.conf; then
    uniflow_compose kill -s HUP nats
  else
    uniflow_compose up -d --no-deps --force-recreate --wait nats
  fi
  uniflow_compose up -d --no-deps --wait service-academic app service-integration
  uniflow_compose up -d --no-deps --wait frontend
  uniflow_compose ps
)
```

Проверьте журнал NATS после [перечитывания прав](https://docs.nats.io/learn/deployment/config-management). Новая операция `academic.courses.v1.dashboard` должна быть разрешена для backend. Запуск генератора тестовых данных и удаление томов не требуются. При сбое до обновления фронтенда сначала проверьте журналы `nats`, `service-academic` и `app`.

### HTTP/2 на внешнем Nginx Ubuntu

Для Nginx 1.25.1 и новее с модулем [ngx_http_v2_module](https://nginx.org/en/docs/http/ngx_http_v2_module.html#http2) подключите фрагмент на хосте, завершающем TLS. Внутренний фронтенд продолжает обслуживать HTTP на порту 80. Из корня репозитория выполните

```sh
nginx -V 2>&1 | grep -- --with-http_v2_module
sudo install -D -m 0644 infrastructure/nginx/uniflow-http2.conf /etc/nginx/snippets/uniflow-http2.conf
```

В существующий HTTPS-блок `server` для `app-hs.dcmail.ru` добавьте одну строку рядом с `listen 443 ssl;`, если HTTP/2 ещё отключён. Сохраните существующие сертификаты и настройки прокси.

```nginx
include /etc/nginx/snippets/uniflow-http2.conf;
```

```sh
sudo nginx -t && sudo systemctl reload nginx
curl --http2 --compressed -fsS -o /dev/null -w 'HTTP/%{http_version} status=%{response_code} first=%{time_starttransfer} total=%{time_total}\n' https://app-hs.dcmail.ru/
```

Ожидается `HTTP/2 status=200`. Для отката удалите добавленную строку include и повторите проверку и перечитывание конфигурации.

### Проверка сжатия за внешним Nginx

После обновления сервисов проверьте сжатие. Стартовые JS и CSS имеют хеш в имени. Проверяйте путь из текущего HTML, так как HTML может сжиматься отдельно.

```sh
site=https://app-hs.dcmail.ru
asset=$(curl -fsS --compressed "$site/" | grep -oE '/assets/index-[A-Za-z0-9_-]+\.js' | head -1)
if [ -n "$asset" ]; then
  curl -fsS --http1.0 -H 'Accept-Encoding: gzip' -D - -o /dev/null "http://127.0.0.1:${FRONTEND_PORT:-8080}$asset"
  curl -fsS -H 'Accept-Encoding: gzip' -D - -o /dev/null "$site$asset"
fi
```

Ожидается HTTP 200 и `Content-Encoding: gzip` в обоих ответах. Для нестандартного порта задайте `FRONTEND_PORT` в оболочке. Если сжатие есть только на порту контейнера, проверьте через `sudo nginx -T` секцию внешнего прокси для фронтенда. В существующем блоке с `proxy_pass` на фронтенд проверьте следующие директивы, избегая дубликатов.

```nginx
proxy_http_version 1.1;
proxy_set_header Accept-Encoding $http_accept_encoding;
```

Сохраните существующие заголовки Host и X-Forwarded-*. Если они наследуются, редактируйте настройки заголовков на том же уровне. После изменения проверьте конфигурацию и перечитайте её командой `sudo nginx -t && sudo systemctl reload nginx`. Повторите проверку JS.
