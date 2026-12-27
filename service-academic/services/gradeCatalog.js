// Reference coursework only. Attempts, grades and semester results belong to users.
export default `
SELECT pg_advisory_xact_lock(212121);
INSERT INTO assignments
  (course_id,title,instructions,assignment_type,created_by_user_id,state,allow_resubmission,due_at,details,created_at,updated_at)
SELECT c.id,w.title,w.instructions,w.kind::enum_assignments_assignment_type,c.teacher_user_id,'published',true,
       ((now() AT TIME ZONE 'Europe/Kirov')::date + w.days + time '18:00') AT TIME ZONE 'Europe/Kirov',
       jsonb_strip_nulls(jsonb_build_object('maximum',w.maximum,'topic',w.title)),now(),now()
FROM course_offerings base
JOIN course_offerings c ON c.group_code=base.group_code AND c.teacher_user_id=base.teacher_user_id
JOIN (VALUES
  ('Базы данных','Практическая № 2','other',10,7,'Составьте запросы с INNER JOIN и LEFT JOIN для таблиц студентов и групп. Объясните различия в выборках.'),
  ('Базы данных','Лабораторная № 2','lab',10,8,'Опишите схему библиотеки в SQL. Добавьте ограничения целостности и примеры их проверки.'),
  ('Базы данных','Реляционные модели','other',NULL,9,'Выделите отношения и ключи в модели учебного отдела. Приложите схему и опишите связи.'),
  ('Английский язык','Лексика и грамматика','other',10,8,'Составьте десять предложений о разработке программ с использованием Present Perfect и Past Simple.'),
  ('Английский язык','Устный ответ','other',NULL,10,'Запишите двухминутный рассказ на английском языке о вашем учебном проекте.'),
  ('Алгоритмы','Алгоритмы сортировки','other',10,9,'Сравните сортировку вставками и слиянием. Укажите сложность и приложите результаты измерений.'),
  ('Алгоритмы','Тест № 1','test',10,12,'Определите сложность линейного и двоичного поиска. Для каждого приведите лучший и худший случай.'),
  ('Математика','Интегралы','other',20,8,'Вычислите интеграл функции x sin(x) от нуля до π. Обоснуйте выбор метода.'),
  ('Математика','Производные','other',10,10,'Найдите производную функции x² ln(x) и исследуйте её экстремумы.'),
  ('Математика','Контрольная № 1','other',20,14,'Исследуйте функцию x³ − 3x на монотонность, найдите точки перегиба и постройте график.'),
  ('Физика','Лабораторная № 2','lab',NULL,9,'Определите ускорение свободного падения по периоду колебаний маятника. Оцените погрешность.'),
  ('Физика','Механика','other',10,12,'Выведите формулу тормозного пути при постоянном ускорении. Постройте график зависимости пути от начальной скорости.'),
  ('Программирование','Структуры данных','other',10,9,'Реализуйте стек и очередь. Приложите код и разберите поведение на пустой коллекции.'),
  ('Программирование','Практическая № 1','other',10,11,'Напишите программу подсчёта частоты слов в тексте. Проверьте обработку регистра и знаков препинания.')
) w(subject,title,kind,maximum,days,instructions) ON c.name=w.subject
WHERE base.external_id='demo-0' AND base.name='Базы данных' AND base.is_active AND c.is_active
  AND c.external_id IN ('demo-0','demo-1','demo-2','demo-study-english','demo-study-algorithms',
                        'demo-study-math','demo-study-physics','demo-study-programming')
  AND NOT EXISTS (SELECT FROM assignments a WHERE a.course_id=c.id AND a.title=w.title);
`;
