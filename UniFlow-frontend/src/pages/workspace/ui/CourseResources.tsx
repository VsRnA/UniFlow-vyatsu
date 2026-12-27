import { RowArrow } from '../../../shared/ui/RowArrow';
import { freshness } from '../model/queryCache';
import { useState } from 'react';
import { listCourseAnnouncements, listCourseMaterialsForMember, type Course, type Material } from '../../../shared/api/academic.generated';
import { useCachedData, type Api } from '../model/learning';
import { universityTime, shiftDay } from '../model/calendar';
import { StudentDialog } from './StudentDialog';

export function recent(value?: string | null, days = 3) {
  if (!value) return false;
  const today = universityTime(new Date()).day;
  return Date.parse(value) <= Date.now() && universityTime(new Date(value)).day >= shiftDay(today, 1 - days);
}

function published(value: string) {
  return new Date(value).toLocaleDateString('ru-RU', { timeZone:'Europe/Kirov', day:'numeric', month:'short' });
}

export function materialInfo(item: Material) {
  const format = item.fileName?.split('.').pop()?.toUpperCase();
  const size = item.fileSize ? (item.fileSize < 1048576
    ? Math.ceil(item.fileSize / 1024) + ' КБ'
    : (item.fileSize / 1048576).toLocaleString('ru-RU', { maximumFractionDigits:1 }) + ' МБ') : '';
  return [format || (item.sourceUrl ? 'Ссылка' : 'Материал'), size, published(item.publishedAt)].filter(Boolean).join(' · ');
}

export function ResourceIcon({ item }: { item?: Material }) {
  const pdf = item && (item.contentType === 'application/pdf' || /\.pdf$/i.test(item.fileName ?? ''));
  const icon = !item ? 'notice' : item.fileName ? 'slides' : 'link';
  return <span className="resource-icon">{pdf ? <>
    <img alt="" src="/design-system/study/paper.svg" /><img alt="" src="/design-system/study/pdf.svg" />
  </> : <img alt="" src={'/design-system/study/' + icon + '.svg'} />}</span>;
}

export function CourseResources({ course, api, notices, title = notices ? 'Объявления' : 'Материалы курса' }: { course: Course; api: Api; notices: boolean; title?: string }) {
  const [selected, select] = useState<number>();
  const items = useCachedData(api, (notices ? 'announcements:' : 'materials:') + course.id,
    notices ? freshness.announcements : freshness.materials, async signal => {
      const input = { courseId: course.id };
      if (notices) return listCourseAnnouncements(input, api.token, signal);
      return listCourseMaterialsForMember(input, api.token, signal);
    });
  const detail = items?.find(item => item.id === selected);
  const linked = detail && !('body' in detail) && items?.find(item => item.id === detail.linkedMaterialId);
  const close = () => select(undefined);
  return <section className="student-home__section course-resources">
    <div className="live-actions"><h2>{title}</h2><small>{items?.length}</small></div>
    {!items && !api.error && <p>Загрузка…</p>}
    {items?.length === 0 && <p>{notices ? 'Объявлений пока нет' : 'Материалов пока нет'}</p>}
    {items?.map(item => {
      const note = 'body' in item;
      const author = note && course.teacherUserId === item.createdByUserId ? course.teacherName : null;
      return <button className="resource-row" key={item.id} onClick={() => select(item.id)}>
        <ResourceIcon item={note ? undefined : item} />
        <span><b>{item.title}</b>
          <small>{note ? [author, published(item.publishedAt)].filter(Boolean).join(' · ') : materialInfo(item)}</small>
          {note && <span>{item.body}</span>}
          {recent(item.publishedAt, note ? 1 : 3) && <small className="study-tag">Новое</small>}
        </span>
        <RowArrow />
      </button>;
    })}
    {detail && <StudentDialog name="course-detail" label={title} close={close}>
      <header><h2>{title}</h2><button onClick={close}>Закрыть</button></header>
      <h3>{detail.title}</h3>
      {'body' in detail ? <p>{detail.body}</p> : <>
        <small>{materialInfo(detail)}</small>
        {detail.description && <p style={{ whiteSpace: 'pre-line' }}>{detail.description}</p>}
        {linked && <button className="dialog-secondary" onClick={() => select(linked.id)}>{linked.title}</button>}
        {[detail.fileUrl, detail.sourceUrl].map((url, index) => url && (/^https?:\/\//i.test(url) || /^\/study\/[a-z]+\.(pdf|pptx)$/.test(url)) &&
          <a key={index} target="_blank" rel="noreferrer" href={url}>{index && !detail.fileName ? 'Открыть источник' : 'Скачать файл'}</a>)}
      </>}
    </StudentDialog>}
  </section>;
}
