export default `
SELECT pg_advisory_xact_lock(212121);

INSERT INTO exam_questions (subject, position, prompt) VALUES
  ('Базы данных', 1, 'Чем первичный ключ отличается от внешнего?'),
  ('Базы данных', 2, 'Как связать таблицы «Заказы» и «Товары»?'),
  ('Базы данных', 3, 'Когда используют LEFT JOIN вместо INNER JOIN?')
ON CONFLICT (subject, position) DO NOTHING;
`;
