// Only the bootstrap dataset owns this external ID. Never enrol users or create attendance records.
export default `
SELECT pg_advisory_xact_lock(212121);

INSERT INTO course_offerings
  (external_id, group_code, name, teacher_user_id, term_code, is_active, created_at, updated_at)
SELECT 'demo-study-' || subject.code, base.group_code, subject.name, base.teacher_user_id,
       base.term_code, true, now(), now()
FROM course_offerings base
CROSS JOIN (VALUES ('english','Английский язык'), ('algorithms','Алгоритмы'),
                   ('math','Математика'), ('physics','Физика'), ('programming','Программирование')) subject(code,name)
WHERE base.external_id='demo-0' AND base.name='Базы данных' AND base.is_active
  AND NOT EXISTS (SELECT FROM course_offerings c WHERE c.group_code=base.group_code
    AND (c.name=subject.name OR (subject.code='algorithms' AND c.name LIKE 'Алгоритмы%')))
ON CONFLICT (external_id) DO NOTHING;

UPDATE course_offerings c SET display_order=ordering.position
FROM (VALUES ('demo-0',1),('demo-1',2),('demo-study-english',2),('demo-2',3),
  ('demo-study-algorithms',3),('demo-study-math',4),('demo-study-physics',5),
  ('demo-study-programming',6)) ordering(external_id,position)
WHERE c.external_id=ordering.external_id AND c.display_order IS NULL
  AND EXISTS (SELECT FROM course_offerings base WHERE base.group_code=c.group_code
    AND base.external_id='demo-0' AND base.name='Базы данных');

WITH reference_week AS (
  SELECT date_trunc('week',s.date::timestamp)::date AS monday,s.group_code,s.date AS existing_day
  FROM schedules s JOIN course_offerings c ON c.group_code=s.group_code
  WHERE s.source_id='demo-0' AND c.external_id='demo-0' AND c.name='Базы данных' AND c.is_active
), slots(day_offset,starts,ends,subject,kind,room) AS (VALUES
  (0,'08:20','09:50','Базы данных','Лекция','Корпус 1 · ауд. 304'),
  (0,'10:10','11:40','Английский язык','Практика','Корпус 1 · ауд. 312'),
  (1,'08:20','09:50','Алгоритмы','Практика','Корпус 2 · ауд. 215'),
  (1,'12:00','13:30','Базы данных','Лабораторная','Корпус 1 · ауд. 305'),
  (1,'15:40','17:10','Английский язык','Практика','Корпус 1 · ауд. 312'),
  (2,'10:10','11:40','Базы данных','Лекция','Корпус 1 · ауд. 304'),
  (2,'12:00','13:30','Английский язык','Практика','Корпус 1 · ауд. 312'),
  (2,'13:50','15:20','Алгоритмы','Лекция','Корпус 2 · ауд. 215'),
  (3,'08:20','09:50','Английский язык','Практика','Корпус 1 · ауд. 312'),
  (3,'12:00','13:30','Алгоритмы','Лекция','Корпус 2 · ауд. 215'),
  (4,'10:10','11:40','Алгоритмы','Лекция','Корпус 2 · ауд. 215'),
  (4,'13:50','15:20','Базы данных','Практика','Корпус 1 · ауд. 304'),
  (5,'10:10','11:40','Базы данных','Экзамен','Корпус 1 · ауд. 304')
)
INSERT INTO schedules
  (group_code,date,starts_at,ends_at,subject,teacher,teacher_user_id,room,lesson_type,source_id,created_at,updated_at)
SELECT w.group_code,w.monday+t.day_offset,t.starts::time,t.ends::time,t.subject,
       original.teacher,original.teacher_user_id,t.room,t.kind,
       'demo-study-' || w.monday || '-' || t.day_offset || '-' || t.starts,now(),now()
FROM reference_week w CROSS JOIN slots t
JOIN schedules original ON original.subject=t.subject AND original.source_id IN ('demo-0','demo-1','demo-2')
WHERE original.group_code=w.group_code AND w.monday+t.day_offset<>w.existing_day
  AND NOT EXISTS (SELECT FROM schedules x WHERE x.group_code=w.group_code
    AND x.date=w.monday+t.day_offset AND x.starts_at<t.ends::time AND x.ends_at>t.starts::time);

INSERT INTO course_materials
  (course_id,title,material_type,source_url,file_name,file_size,created_by_user_id,published_at,created_at,updated_at)
SELECT c.id,m.title,'lecture',m.url,m.filename,m.bytes,c.teacher_user_id,now()-m.age*interval '1 day',now(),now()
FROM course_offerings c
JOIN (VALUES
  ('demo-0','Проектирование реляционных БД','/study/design.pdf','design.pdf',76454,0),
  ('demo-0','Нормализация данных','/study/normalization.pdf','normalization.pdf',75485,2),
  ('demo-0','Практикум по SQL','/study/sql.pdf','sql.pdf',75427,5),
  ('demo-0','Реляционная модель данных','/study/relational.pptx','relational.pptx',35311,8),
  ('demo-0','Справочник PostgreSQL','https://www.postgresql.org/docs/current/',NULL,NULL,13),
  ('demo-study-english','Грамматика английского языка','https://learnenglish.britishcouncil.org/grammar',NULL,NULL,4),
  ('demo-study-algorithms','Алгоритмы сортировки','https://algs4.cs.princeton.edu/20sorting/',NULL,NULL,1),
  ('demo-study-math','Математический анализ','https://openstax.org/details/books/calculus-volume-1',NULL,NULL,1),
  ('demo-study-physics','Механика','https://openstax.org/details/books/university-physics-volume-1',NULL,NULL,4),
  ('demo-study-programming','Введение в Python','https://docs.python.org/3/tutorial/',NULL,NULL,1)
) m(external_id,title,url,filename,bytes,age) ON c.external_id=m.external_id
WHERE c.is_active AND (c.external_id <> 'demo-0' OR c.name='Базы данных')
AND NOT EXISTS (SELECT FROM course_materials x WHERE x.course_id=c.id AND x.title=m.title);

INSERT INTO assignments
  (course_id,title,instructions,assignment_type,created_by_user_id,state,allow_resubmission,due_at,created_at,updated_at)
SELECT c.id,'Практическая № 5',E'Запросы SQL\\nСоставьте запросы из практикума и приложите результаты выполнения.',
       'other',c.teacher_user_id,'published',true,
       ((now() AT TIME ZONE 'Europe/Kirov')::date + 2 + time '18:00') AT TIME ZONE 'Europe/Kirov',now(),now()
FROM course_offerings c
WHERE c.external_id='demo-0' AND c.name='Базы данных' AND c.is_active
AND NOT EXISTS (SELECT FROM assignments x WHERE x.course_id=c.id AND x.title='Практическая № 5');

INSERT INTO course_announcements
  (course_id,title,body,created_by_user_id,published_at,created_at,updated_at)
SELECT c.id,a.title,a.body,c.teacher_user_id,now()-a.age*interval '1 day',now(),now()
FROM course_offerings c
JOIN assignments task ON task.course_id=c.id AND task.title='Практическая № 5'
CROSS JOIN LATERAL (VALUES
  ('Консультация перед зачётом','В четверг обсудим вопросы по лабораторным работам и подготовку к зачёту.',0),
  ('Материалы к лабораторной № 4','Добавила методические рекомендации и примеры проектирования базы данных. Используйте их при выполнении работы.',2),
  ('Срок сдачи практической работы','Практическую работу № 5 необходимо сдать до ' ||
    to_char(task.due_at AT TIME ZONE 'Europe/Kirov','DD.MM.YYYY, HH24:MI') || '.',5)
) a(title,body,age)
WHERE c.external_id='demo-0' AND c.name='Базы данных' AND c.is_active
AND task.id=(SELECT min(id) FROM assignments WHERE course_id=c.id AND title=task.title)
AND NOT EXISTS (SELECT FROM course_announcements x WHERE x.course_id=c.id AND x.title=a.title);
`;
