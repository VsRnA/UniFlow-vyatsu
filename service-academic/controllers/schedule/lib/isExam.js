const types = new Set(['экзамен', 'exam']);

export default (lessonType) => types.has(lessonType?.trim().toLowerCase());
