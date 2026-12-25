import { createHmac } from 'node:crypto';
import config from '#config/config.js';

export default ({ sourceId = 'vyatsu', email, claimCode }) => createHmac('sha256', config.claimCodePepper)
  .update(`${sourceId}:${email.trim().toLowerCase()}:${claimCode.trim()}`)
  .digest('hex');
