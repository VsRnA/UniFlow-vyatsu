import db, { Op } from '#db';

export default (query, options) => db.ExternalIdentity.findAll({
  ...options?.sequelizeOptions,
  attributes: ['userId', 'universityPersonExternalId'],
  where: {
    universitySourceId: query.sourceId,
    universityPersonExternalId: { [Op.in]: query.externalIds },
  },
});
