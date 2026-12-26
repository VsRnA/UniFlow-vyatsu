export default ({ entry, lessonType }, options) => entry.update({ lessonType }, options?.sequelizeOptions);
