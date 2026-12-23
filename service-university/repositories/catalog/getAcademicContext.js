import db from '#db';

export default async ({ sourceId, email }) => {
  const person = await db.UniversityPerson.findOne({
    where: { sourceId, email: email.trim().toLowerCase(), status: 'active' },
  });
  if (!person) return null;

  const catalogPerson = await db.UniversityCatalogRecord.findOne({
    where: { sourceId, dataset: 'people', externalId: person.externalPersonId, status: 'active' },
  });
  if (!catalogPerson) return null;

  const memberships = await db.UniversityCatalogRelation.findAll({
    where: { targetRecordId: catalogPerson.id, relationType: 'person' },
    include: [{
      model: db.UniversityCatalogRecord,
      as: 'sourceRecord',
      required: true,
      where: { sourceId, dataset: 'memberships', status: 'active' },
      include: [{
        model: db.UniversityCatalogRelation,
        as: 'outgoingRelations',
        include: [{
          model: db.UniversityCatalogRecord,
          as: 'targetRecord',
          required: true,
          where: { sourceId, status: 'active' },
        }],
      }],
    }],
  });

  const result = [];
  for (const membershipRelation of memberships) {
    const membership = membershipRelation.sourceRecord;
    const membershipLinks = membership.outgoingRelations || [];
    const groupLink = membershipLinks.find(({ relationType, targetRecord }) => (
      relationType === 'group' && targetRecord.dataset === 'groups'
    ));
    if (!groupLink) continue;

    const group = groupLink.targetRecord;
    const groupLinks = await db.UniversityCatalogRelation.findAll({
      where: { sourceRecordId: group.id },
      include: [{
        model: db.UniversityCatalogRecord,
        as: 'targetRecord',
        required: true,
        where: { sourceId, status: 'active' },
      }],
    });
    const linkedRecords = new Map(groupLinks.map(({ relationType, targetRecord }) => [
      relationType,
      targetRecord,
    ]));
    const faculty = linkedRecords.get('faculty');
    const program = linkedRecords.get('program');
    const period = linkedRecords.get('period');
    if (!faculty || !program || !period) continue;

    result.push({
      externalId: membership.externalId,
      role: membership.data.role,
      validFrom: membership.data.validFrom || null,
      validTo: membership.data.validTo || null,
      group: {
        externalId: group.externalId,
        code: group.code,
        name: group.name,
        faculty: serializeCatalogRecord(faculty),
        program: serializeCatalogRecord(program),
        period: serializeCatalogRecord(period),
      },
    });
  }

  return {
    person: {
      externalPersonId: person.externalPersonId,
      email: person.email,
      firstName: person.firstName,
      lastName: person.lastName,
      middleName: person.middleName,
      personType: person.personType,
      status: person.status,
    },
    memberships: result,
  };
};

function serializeCatalogRecord(record) {
  return {
    externalId: record.externalId,
    code: record.code,
    name: record.name,
    status: record.status,
    ...record.data,
  };
}
