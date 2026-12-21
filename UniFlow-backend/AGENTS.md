# Работа с repository

При создании и изменении функций доступа к хранилищам обязательно следуй полному правилу [`codex/rules/repository.md`](../codex/rules/repository.md). Перед изменением проверь функцию и всех callers, контракт параметров и результата, транзакции, связи и соглашения ORM проекта.

Repository-функции размещай по ресурсу и операции, например `repositories/users/create.js`, `get.js`, `find.js`, `list.js`, а также в соответствующих папках `userRoles`, `userRoleAssignments` и других ресурсов. В index каждой ресурсной папки экспортируй операции по их коротким именам, а корневой `repositories/index.js` должен экспортировать ресурсные папки namespace-ами вида `export * as rUsers from './users/index.js'`. Функции объявляй анонимными default exports. Бизнес-логику, HTTP request/response, повторную валидацию и политику фильтрации в repository не добавляй.
