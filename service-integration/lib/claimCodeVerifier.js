import { createHmac } from 'node:crypto';
import config from '#config';

export default ({ sourceId = 'vyatsu', email, claimCode }) => createHmac('sha256', config.CLAIM_CODE_PEPPER)
  .update(`${sourceId}:${email.trim().toLowerCase()}:${claimCode.trim()}`)
  .digest('hex');
