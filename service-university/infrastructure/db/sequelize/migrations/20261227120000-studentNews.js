const publications = [
  {
    title: 'График работы библиотеки',
    body: 'Во время сессии читальный зал работает по продлённому графику.',
    card: {
      cover: 'library',
      date: '22 декабря',
      publisher: 'Научная библиотека',
      heading: 'График на время сессии',
      sections: [
        { heading: 'Понедельник — пятница', text: 'С 8:00 до 20:00' },
        { heading: 'Суббота', text: 'С 9:00 до 16:00. В воскресенье библиотека закрыта.' },
      ],
    },
  },
  {
    title: 'Студенческий научный семинар',
    body: 'Студенты представят исследовательские проекты и обсудят результаты с преподавателями.',
    card: {
      cover: 'seminar',
      date: '25 декабря',
      publisher: 'Научное общество',
      heading: 'Программа семинара',
      eventDescription: 'Студенты представят свои исследования и ответят на вопросы участников.',
      sections: [
        { heading: '25 декабря · 14:00–16:00', text: 'Корпус 1 · ауд. 215' },
        { heading: 'Как участвовать', text: 'Вход свободный. После каждого доклада будет время для вопросов и обратной связи.' },
      ],
    },
  },
];

export default {
  async up({ sequelize }) {
    await sequelize.transaction(async (transaction) => {
      await sequelize.query(`
        ALTER TABLE announcements ADD COLUMN card jsonb,
          ALTER COLUMN created_by_user_id DROP NOT NULL,
          ADD CONSTRAINT announcements_author_or_card CHECK (created_by_user_id IS NOT NULL OR card IS NOT NULL)
      `, { transaction });
      for (const { title, body, card } of publications) {
        if (card.cover === 'seminar') {
          await sequelize.query(`
            UPDATE announcements SET body = $2, card = $3::jsonb
            WHERE title = $1 AND body = 'Место встречи — аудитория 304' AND card IS NULL
          `, { bind: [title, body, JSON.stringify(card)], transaction });
        }
        await sequelize.query(`
          INSERT INTO announcements (title, body, card, published_at, created_at, updated_at)
          SELECT $1::varchar(255), $2::text, $3::jsonb, now(), now(), now()
          WHERE NOT EXISTS (SELECT 1 FROM announcements WHERE title = $1::varchar(255))
        `, { bind: [title, body, JSON.stringify(card)], transaction });
      }
    });
  },
  async down({ sequelize }) {
    await sequelize.transaction(async (transaction) => {
      await sequelize.query(`
        UPDATE announcements SET body = 'Место встречи — аудитория 304'
        WHERE created_by_user_id IS NOT NULL AND card->>'cover' = 'seminar' AND body = $1
      `, { bind: [publications[1].body], transaction });
      await sequelize.query('DELETE FROM announcements WHERE created_by_user_id IS NULL AND card IS NOT NULL', { transaction });
      await sequelize.query(`
        ALTER TABLE announcements DROP CONSTRAINT announcements_author_or_card,
          ALTER COLUMN created_by_user_id SET NOT NULL, DROP COLUMN card
      `, { transaction });
    });
  },
};
