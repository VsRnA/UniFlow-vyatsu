import db from '#db';

export default async (values) => db.IntegrationImport.create(values);
