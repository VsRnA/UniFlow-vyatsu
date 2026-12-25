import { rIntegrationImports } from '#repos';

export default ({ params }) => rIntegrationImports.get(params.importId);
