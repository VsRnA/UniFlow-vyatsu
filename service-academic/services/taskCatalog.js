export default `
SELECT pg_advisory_xact_lock(212121);
INSERT INTO assignments
  (course_id,title,instructions,assignment_type,created_by_user_id,state,allow_resubmission,due_at,created_at,updated_at)
SELECT c.id, task.title, task.instructions, 'other', c.teacher_user_id, 'published', true,
       ((now() AT TIME ZONE 'Europe/Kirov')::date + task.days + time '18:00') AT TIME ZONE 'Europe/Kirov', now(), now()
FROM course_offerings c
JOIN course_offerings base ON base.group_code=c.group_code AND base.external_id='demo-0'
  AND base.name='Базы данных' AND base.is_active
JOIN (VALUES
  ('english','Эссе: Information Technology','Напишите на английском языке эссе объёмом 200–250 слов о влиянии информационных технологий на обучение. Приведите два примера и приложите текст.',3),
  ('algorithms','Практическая работа № 5','Реализуйте двоичный поиск в упорядоченном массиве. Приложите исходный код, результаты для граничных случаев и оценку сложности.',5),
  ('algorithms','Практическая работа № 3','Реализуйте очередь на основе массива. Покажите работу операций добавления и удаления на примерах.',-3),
  ('algorithms','Отчёт по практике','Сравните затраты памяти и времени для двух алгоритмов обработки данных. Приложите таблицу измерений и выводы.',-1)
) task(subject,title,instructions,days) ON c.external_id='demo-study-' || task.subject
  OR (task.subject='algorithms' AND c.external_id='demo-2' AND c.name LIKE 'Алгоритмы%')
  OR (task.subject='english' AND c.external_id='demo-1' AND c.name='Английский язык')
WHERE c.is_active AND c.teacher_user_id=base.teacher_user_id
AND NOT EXISTS (SELECT FROM assignments a WHERE a.course_id=c.id AND a.title=task.title);
`;
