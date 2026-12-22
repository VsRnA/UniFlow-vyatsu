import db from '#db';

export default async (data, options) => db.VariantSelection.create(data, options?.sequelizeOptions);
