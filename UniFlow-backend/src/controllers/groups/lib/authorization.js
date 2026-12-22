import { ForbiddenError } from '#errors';

export function assertAdministrator(user) {
  if (!user.roles.includes('admin')) {
    throw new ForbiddenError('Операция доступна только администратору');
  }
}

export function assertCanManageMembers(actorRole, targetRole) {
  if (actorRole === 'admin' || (actorRole === 'teacher' && targetRole !== 'teacher')) return;
  if (actorRole === 'leader' && targetRole === 'student') return;
  throw new ForbiddenError('Недостаточно прав для управления составом группы');
}

export function assertCanViewMembers(actorRole) {
  if (actorRole === 'admin' || actorRole === 'teacher' || actorRole === 'leader') return;
  throw new ForbiddenError('Состав группы доступен преподавателю и старосте');
}
