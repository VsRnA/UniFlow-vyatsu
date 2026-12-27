import db from '#db';

export const list = () => db.FaqArticle.findAll({ order: [['id', 'ASC']] });

export const categories = () => db.SupportCategory.findAll({ order: [['id', 'ASC']] });
