import { rAcademic } from '#repos';

export default ({ query }) => rAcademic.list({
  groupCode: query.groupCode,
  kind: query.kind,
  from: query.from,
  to: query.to,
});
