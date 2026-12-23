import db from '#db';

export const findRecord = (query, options) => db.UniversityCatalogRecord.findOne({
  where: query,
  transaction: options.transaction,
  ...(options.lock ? { lock: options.lock } : {}),
});

export const upsertRecord = async (values, options) => {
  const identity = { sourceId: values.sourceId, dataset: values.dataset, externalId: values.externalId };
  const current = await db.UniversityCatalogRecord.findOne({
    where: identity,
    transaction: options.transaction,
    lock: options.transaction.LOCK.UPDATE,
  });
  return current
    ? current.update(values, { transaction: options.transaction })
    : db.UniversityCatalogRecord.create(values, { transaction: options.transaction });
};

export const replaceRelations = async ({ sourceRecordId, relations }, options) => {
  await db.UniversityCatalogRelation.destroy({
    where: { sourceRecordId },
    transaction: options.transaction,
  });
  if (!relations.length) return [];
  return db.UniversityCatalogRelation.bulkCreate(relations, { transaction: options.transaction });
};

export const listIncomingRelations = (query, options) => db.UniversityCatalogRelation.findAll({
  where: query,
  include: [{
    model: db.UniversityCatalogRecord,
    as: 'sourceRecord',
    required: true,
    include: [{
      model: db.UniversityCatalogRelation,
      as: 'outgoingRelations',
      include: [{ model: db.UniversityCatalogRecord, as: 'targetRecord' }],
    }],
  }],
  transaction: options.transaction,
  ...(options.lock ? { lock: options.lock } : {}),
});

export const listScheduleRelationsForGroup = ({ sourceId, groupId }, options) => db.UniversityCatalogRelation.findAll({
  where: { targetRecordId: groupId, relationType: 'group' },
  include: [{
    model: db.UniversityCatalogRecord,
    as: 'sourceRecord',
    required: true,
    where: { sourceId, dataset: 'schedule' },
  }],
  transaction: options.transaction,
  lock: options.transaction.LOCK.UPDATE,
});

export const upsertUniversityPerson = async ({ sourceId, sourceVersion, externalId, person }, options) => {
  const identity = { sourceId, externalPersonId: externalId };
  const values = {
    ...identity,
    sourceVersion,
    email: person.email.trim().toLowerCase(),
    firstName: person.firstName.trim(),
    lastName: person.lastName.trim(),
    middleName: person.middleName?.trim() || null,
    personType: person.personType,
    status: person.status,
  };
  const current = await db.UniversityPerson.findOne({
    where: identity,
    transaction: options.transaction,
    lock: options.transaction.LOCK.UPDATE,
  });
  return current
    ? current.update(values, { transaction: options.transaction })
    : db.UniversityPerson.create(values, { transaction: options.transaction });
};

export const updateRecord = (record, values, options) => record.update(values, {
  transaction: options.transaction,
});
