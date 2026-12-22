import replaceRange from './srv/replaceRange.js';

export default ({ payload }) => replaceRange({
  groupCode: payload.groupCode,
  from: payload.from,
  to: payload.to,
  lessons: payload.lessons,
});
