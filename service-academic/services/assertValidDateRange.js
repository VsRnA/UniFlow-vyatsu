import { ValidationError } from '#errors';

export default (from, to) => {
  if (from > to) {
    throw new ValidationError(
      'Дата начала не может быть позже даты окончания',
    );
  }
};
