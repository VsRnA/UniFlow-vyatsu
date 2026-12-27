import db, { Op } from '#db';

export default async (query, options) => db.CourseMaterial.findAll({
  ...options?.sequelizeOptions,
  where: {
    courseId: query.courseId,
    isPublished: true,
    ...(query.viewerId !== undefined && {
      [Op.or]: [
        { recipientIds: null },
        ...(query.viewerId === null ? [] : [{ recipientIds: { [Op.contains]: [query.viewerId] } }]),
      ],
    }),
  },
  order: [['publishedAt', 'DESC'], ['id', 'DESC']],
});
