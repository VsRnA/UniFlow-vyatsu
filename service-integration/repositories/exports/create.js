import db from '#db';

export default async (values) => db.IntegrationExport.create(values);
