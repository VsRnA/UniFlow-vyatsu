import checkHealth from '../controllers/system/health.js';

export default {
  checkIntegrationHealth: {
    handler: checkHealth,
  },
};
