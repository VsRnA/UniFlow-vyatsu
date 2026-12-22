import getFile from './srv/file.js';

export default ({ payload, context }) => getFile({ payload, context });
