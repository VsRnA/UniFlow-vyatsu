import { Artwork } from '../../../shared/ui';
import { CalendarDays } from 'lucide-react';

export function LessonArt({ subject }: { subject: string }) {
  const name = /баз(?:а|ы)? данных/i.test(subject) ? 'database'
    : /английск/i.test(subject) ? 'english'
    : /алгоритм/i.test(subject) ? 'algorithms'
    : /физик/i.test(subject) ? 'physics'
    : /математик/i.test(subject) ? 'math'
    : /тесты/i.test(subject) ? 'test'
    : /программирован/i.test(subject) ? 'programming' : undefined;
  return <span className="student-home__artwork">
    {name ? <Artwork name={name} /> : <CalendarDays size={24} aria-hidden />}
  </span>;
}
