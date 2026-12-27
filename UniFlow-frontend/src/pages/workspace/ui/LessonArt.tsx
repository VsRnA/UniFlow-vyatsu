import { Artwork } from '../../../shared/ui';
import { lessonArtwork } from '../model/lessonArtwork';

export function LessonArt({ subject }: { subject: string }) {
  return <span className="student-home__artwork">
    <Artwork name={lessonArtwork(subject)} />
  </span>;
}
