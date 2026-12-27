import dashboard from './srv/dashboard.js';

export default (teacher) => ({ context, query }) => dashboard({
  teacher,
  groupId: query.groupId,
  userId: context.user.id,
});
