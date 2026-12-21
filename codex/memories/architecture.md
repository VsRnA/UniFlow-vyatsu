# Архитектурная память

- Корневой `index.js` сервиса — композиция запуска: проверить конфигурацию, инициализировать gateway, зарегистрировать маршруты и настроить graceful shutdown. Подключение/конфигурация NATS gateway — singleton в `infrastructure/nats.js`; регистрация операций — `infrastructure/natsSubscribe.js`; детали transport держать под `infrastructure/nats/`.
- Не смешивать в одном NATS-модуле загрузку OpenAPI, discovery operations, регистрацию подписок, нормализацию/валидацию сообщений и обработку ответов. Разделять по ответственности, без механического создания лишних слоёв.
- При проверке по `codex/rules` сверять контракт OpenAPI с runtime handler и формой response/error. Правила БД и repositories применять только когда сервис реально владеет хранилищем; не заводить их каркас для сервиса без persistence.
