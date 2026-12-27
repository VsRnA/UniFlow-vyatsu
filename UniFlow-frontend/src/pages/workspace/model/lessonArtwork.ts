import type { ArtworkName } from '../../../shared/ui';

export function lessonArtwork(subject: string): ArtworkName {
  if (/баз(?:а|ы)?\s+данных/i.test(subject)) return 'database';
  if (/компьютерн[а-я]+\s+сет/i.test(subject)) return 'networks';
  if (/распредел[её]нн[а-я]+\s+систем/i.test(subject)) return 'distributed';
  if (/анализ\s+данных/i.test(subject)) return 'analytics';
  if (/английск/i.test(subject)) return 'english';
  if (/алгоритм/i.test(subject)) return 'algorithms';
  if (/физик/i.test(subject)) return 'physics';
  if (/математик/i.test(subject)) return 'math';
  if (/тесты/i.test(subject)) return 'test';
  if (/программирован/i.test(subject)) return 'programming';
  return 'library';
}
