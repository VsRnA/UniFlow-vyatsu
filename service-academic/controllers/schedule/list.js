import list from './srv/list.js';

export default ({ payload }) => list({
  groupCode: payload.groupCode,
  from: payload.from,
  to: payload.to,
});
