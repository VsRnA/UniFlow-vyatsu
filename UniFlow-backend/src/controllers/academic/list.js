import { rAcademic } from '#repos';

export default ({ query }) => rAcademic.list({
  groupCode: query.groupCode,
  from: query.from,
  to: query.to,
});
