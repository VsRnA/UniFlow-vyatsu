export type ArtworkName =
  | 'networks' | 'distributed' | 'analytics'
  | 'database' | 'english' | 'algorithms' | 'laboratory' | 'essay' | 'practice'
  | 'math' | 'physics' | 'programming' | 'exam' | 'seminar' | 'library'
  | 'test' | 'pdf' | 'video' | 'deadline' | 'support' | 'result';

const artworkLayers: Record<ArtworkName, string[]> = {
  networks: ['artwork-networks.svg'],
  distributed: ['artwork-distributed.svg'],
  analytics: ['artwork-analytics.svg'],
  database: ['artwork-database.svg'],
  english: ['artwork-english.svg'],
  algorithms: ['artwork-algorithms-connectors.svg', 'artwork-algorithms-left.svg', 'artwork-algorithms-top.svg', 'artwork-algorithms-right.svg'],
  laboratory: ['artwork-lab-flask.svg', 'artwork-lab-terminal.svg'],
  essay: ['artwork-essay.svg'],
  practice: ['artwork-practice.svg'],
  math: ['artwork-math.svg'],
  physics: ['artwork-physics.svg'],
  programming: ['artwork-programming.svg'],
  exam: ['artwork-exam.svg'],
  seminar: ['artwork-seminar-board.svg', 'artwork-seminar-lectern.svg'],
  library: ['artwork-library-bottom.svg', 'artwork-library-middle.svg', 'artwork-library-top.svg'],
  test: ['artwork-test-sheet.svg', 'artwork-test-check.svg'],
  pdf: ['artwork-pdf-paper.svg', 'artwork-pdf-label.svg'],
  video: ['artwork-video.svg'],
  deadline: ['artwork-deadline-clock.svg', 'artwork-deadline-alert.svg'],
  support: ['artwork-support-blue.svg', 'artwork-support-mint.svg'],
  result: ['artwork-result-left.svg', 'artwork-result-right.svg', 'artwork-result-medal.svg'],
};

export function Artwork({ name, label, className = '' }: { name: ArtworkName; label?: string; className?: string }) {
  const classes = ['uf-artwork-asset', `uf-artwork-asset--${name}`, className].filter(Boolean).join(' ');

  if (name === 'laboratory') {
    return <span className={`${classes} uf-artwork-laboratory`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <span className="uf-artwork-laboratory__canvas">
        <span className="uf-artwork-laboratory__flask"><img src="/design-system/artwork-lab-flask.svg" alt="" /></span>
        <span className="uf-artwork-laboratory__terminal"><img src="/design-system/artwork-lab-terminal.svg" alt="" /></span>
      </span>
    </span>;
  }

  return <span className={classes} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
    {artworkLayers[name].map((asset) => <img key={asset} src={`/design-system/${asset}`} alt="" />)}
  </span>;
}
