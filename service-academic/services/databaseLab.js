// Only provision the reference course. A matching existing title belongs to its author.
export default `
WITH labs AS (
  INSERT INTO assignments
    (course_id,title,instructions,assignment_type,created_by_user_id,state,allow_resubmission,due_at,details,created_at,updated_at)
  SELECT c.id,l.title,
    E'Спроектируйте реляционную базу данных для выбранной предметной области.\\n\\n1. Постройте ER-диаграмму.\\n2. Нормализуйте таблицы до третьей нормальной формы.\\n3. Подготовьте SQL-скрипт и отчёт с результатами.',
    'lab',c.teacher_user_id,'published',true,
    ((now() AT TIME ZONE 'Europe/Kirov')::date + l.days + time '23:59') AT TIME ZONE 'Europe/Kirov',
    jsonb_build_object('topic','Проектирование реляционной БД','maximum',10,'teacher','Смирнова О. В.',
      'criteria','Структура БД — 4 балла · Нормализация — 3 балла · SQL-запросы — 3 балла.',
      'materials','[{"title":"Методические указания","url":"/assignments/database.pdf","size":26802},{"title":"Шаблон отчёта","url":"/assignments/report.docx","size":4051}]'::jsonb),
    now(),now()
  FROM course_offerings c CROSS JOIN (VALUES ('Лабораторная работа № 4',7),('Проектирование БД без варианта',14)) l(title,days)
  WHERE c.external_id='demo-0' AND c.name='Базы данных'
    AND NOT EXISTS (SELECT 1 FROM assignments a WHERE a.course_id=c.id AND a.title=l.title)
  RETURNING id,title
)
INSERT INTO assignment_variants (assignment_id,label,capacity,created_at,updated_at)
SELECT id,v.label,v.capacity,now(),now() FROM labs CROSS JOIN (VALUES
  ('Вариант 1 · Информационная система библиотеки',2),
  ('Вариант 2 · База данных интернет-магазина',3),
  ('Вариант 3 · Учёт студентов университета',1)
) v(label,capacity)
WHERE title='Лабораторная работа № 4'
ORDER BY v.label`;
