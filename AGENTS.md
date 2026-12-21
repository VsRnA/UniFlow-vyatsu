# Правила репозитория

Общие инженерные правила для всех компонентов и сервисов хранятся в [`codex/rules/`](codex/rules/). Перед проектированием или изменением кода изучай применимые руководства и следуй им вместе с локальными соглашениями затронутого проекта.

- Архитектурные границы и распределение ответственности: [`codex/rules/system-design.md`](codex/rules/system-design.md).
- Сценарии приложения: [`codex/rules/scenarios.md`](codex/rules/scenarios.md).
- Внешние API-контракты: [`codex/rules/ap-guid.md`](codex/rules/ap-guid.md).
- Модели данных и миграции: [`codex/rules/database-modeling.md`](codex/rules/database-modeling.md).
- Общий стиль прикладного кода: [`codex/rules/code-style.md`](codex/rules/code-style.md).
- Доступ к данным и repositories: [`codex/rules/repository.md`](codex/rules/repository.md).

Применяй только правила, относящиеся к задаче. Требования пользователя, фактическая архитектура и явные соглашения конкретного сервиса определяют детали реализации.
