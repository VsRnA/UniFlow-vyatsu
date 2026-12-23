import getImport from './srv/getImport.js';

export default async ({ params }) => getImport(params.id);
