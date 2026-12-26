import pg from 'pg';
import { readFileSync } from 'node:fs';
const { people, ids } = JSON.parse(readFileSync(0, 'utf8'));
const { POSTGRES_USER: user, POSTGRES_PASSWORD: password, POSTGRES_DB: database } = process.env;
const db = new pg.Client({ host: 'postgres', user, password, database });
await db.connect();
try {
  await db.query('BEGIN');
  for (const p of people || []) {
    console.error('Каталог', p.key);
    await db.query(
      `INSERT INTO university_people(id,source_id,external_person_id,email,first_name,last_name,person_type,status,source_version,created_at,updated_at)
    VALUES(gen_random_uuid(),'vyatsu',$1,$2,$3,$4,$5,'active','demo-v1',now(),now()) ON CONFLICT DO NOTHING`,
      [p.externalPersonId, p.email, p.firstName, p.lastName, p.role === 'teacher' ? 'employee' : 'student'],
    );
    await db.query(
      `INSERT INTO university_catalog_records(id,source_id,dataset,external_id,name,code,source_version,data,created_at,updated_at)
    VALUES(gen_random_uuid(),'vyatsu','groups',$1,$1,$1,'demo-v1','{}',now(),now()) ON CONFLICT DO NOTHING`,
      [p.group],
    );
  }
  if (ids)
    await db.query(
      `INSERT INTO announcements(title,body,created_by_user_id,published_at,created_at,updated_at)
 SELECT 'Студенческий научный семинар','Место встречи — аудитория 304',$1,now(),now(),now()
 WHERE NOT EXISTS (SELECT FROM announcements WHERE title='Студенческий научный семинар')`,
      [ids.teacher],
    );
  await db.query('COMMIT');
} finally {
  await db.end();
}
