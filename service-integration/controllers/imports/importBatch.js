import importBatch from './srv/importBatch.js';
import { invalidRequest } from '#lib/errors.js';

export default async ({ payload, headers, context }) => {
  validateRecords(payload.dataset, payload.records, payload.scope);
  return importBatch({
    ...payload,
    idempotencyKey: headers['idempotency-key'],
    requestId: context.requestId,
  });
};

function validateRecords(dataset, records, scope) {
  const externalIds = new Set();
  const studentEmails = new Set();
  for (const record of records) {
    const externalId = dataset === 'people' ? record.externalPersonId : record.externalId;
    if (externalIds.has(externalId)) {
      throw invalidRequest(`Внешний идентификатор ${externalId} повторяется в пакете`);
    }
    externalIds.add(externalId);

    if (dataset === 'people' && record.personType === 'student') {
      const email = record.email.trim().toLowerCase();
      if (studentEmails.has(email)) {
        throw invalidRequest(`Почта студента ${email} повторяется в пакете`);
      }
      studentEmails.add(email);
      if (record.claimCode && (!record.claimCodeExpiresAt
        || Date.parse(record.claimCodeExpiresAt) <= Date.now())) {
        throw invalidRequest(`Для записи ${record.externalPersonId} укажите будущий срок действия кода`);
      }
    }

    if (record.startsOn && record.endsOn && record.startsOn > record.endsOn) {
      throw invalidRequest(`Дата окончания записи ${externalId} должна быть позже даты начала`);
    }
    if (record.date && record.startsAt && record.endsAt
      && Date.parse(`${record.date}T${record.startsAt}Z`) >= Date.parse(`${record.date}T${record.endsAt}Z`)) {
      throw invalidRequest(`Время окончания записи ${externalId} должно быть позже времени начала`);
    }
    if (record.validFrom && record.validTo && record.validFrom > record.validTo) {
      throw invalidRequest(`Дата окончания связи ${externalId} должна быть позже даты начала`);
    }
  }

  if (dataset === 'schedule') {
    if (scope.from > scope.to) throw invalidRequest('Конец диапазона расписания раньше его начала');
    if (records.some(({ date }) => date < scope.from || date > scope.to)) {
      throw invalidRequest('Занятие выходит за диапазон расписания');
    }
  }
}
