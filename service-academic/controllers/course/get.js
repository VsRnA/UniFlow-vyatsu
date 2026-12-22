import getCourse from './srv/get.js';

export default ({ payload }) => getCourse({ id: payload.id });
