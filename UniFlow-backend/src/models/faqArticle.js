export default (sequelize, T) =>
  sequelize.define(
    'FaqArticle',
    {
      id: { type: T.INTEGER.UNSIGNED, primaryKey: true },
      category: T.STRING(100),
      title: T.STRING(255),
      icon: T.STRING(64),
      categoryIcon: T.STRING(64),
      popular: T.BOOLEAN,
      steps: T.JSON,
    },
    { tableName: 'faq_articles', timestamps: false, underscored: true },
  );
