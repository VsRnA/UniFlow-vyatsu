import { useState, type ReactNode } from 'react';
import { CourseTabs } from '../../../shared/ui';
import {
  studyCourses,
  studyAssignments,
  studyAnnouncements,
  studyMaterials,
  type StudyTab,
} from '../model/study';
import './study.css';

type Course = (typeof studyCourses)[number];
const layers = {
  algorithms: ['lines', 'left', 'top', 'right'],
  laboratory: ['flask', 'terminal'],
  pdf: ['paper', 'pdf'],
};
function StudyIcon({
  name,
}: {
  name:
    | Course['artwork']
    | (typeof studyMaterials)[number]['artwork']
    | (typeof studyAssignments)[number]['artwork']
    | 'notice';
}) {
  const parts = name === 'algorithms' || name === 'laboratory' || name === 'pdf' ? layers[name] : [name];
  return (
    <span className="study-icon">
      <span>
        {parts.map((part) => (
          <img key={part} className={'study-' + part} src={`/design-system/study/${part}.svg`} alt="" />
        ))}
      </span>
    </span>
  );
}
function CourseButton({
  course,
  onSelect,
  compact = false,
}: {
  course: Course;
  onSelect: (id: string) => void;
  compact?: boolean;
}) {
  return (
    <button className="study-course" onClick={() => onSelect(course.id)}>
      <StudyIcon name={course.artwork} />
      <span className="study-copy">
        <strong>{course.name}</strong>
        <small>{course.teacher}</small>
      </span>
      <span className="study-arrow">→</span>
      {!compact && (
        <span className="study-tags">
          {course.activity && <span className="study-tag warning">{course.activity}</span>}
          {course.fresh && <span className="study-tag">Новые материалы</span>}
        </span>
      )}
    </button>
  );
}
function Panel({ title, children }: { title: string; children: ReactNode[] }) {
  return (
    <section className="study-panel">
      <header>
        <h2>{title}</h2>
        <span>{children.length}</span>
      </header>
      {children}
    </section>
  );
}
export function StudyCourseList({ onSelectCourse }: { onSelectCourse: (id: string) => void }) {
  const [semester, setSemester] = useState('3 семестр · 2026/27');
  return (
    <div className="study-stack">
      <header className="study-heading">
        <div>
          <h1>
            <span>Мои курсы</span>
            <span>Учёба</span>
          </h1>
          <p>{studyCourses.length} дисциплин</p>
        </div>
        <select aria-label="Семестр" value={semester} onChange={(event) => setSemester(event.target.value)}>
          <option>3 семестр · 2026/27</option>
          <option>2 семестр · 2025/26</option>
          <option>1 семестр · 2025/26</option>
        </select>
      </header>
      <div className="study-grid">
        {studyCourses.map((course) => (
          <CourseButton key={course.id} course={course} onSelect={onSelectCourse} />
        ))}
      </div>
    </div>
  );
}
export function StudyCourse({
  course,
  tab,
  onTabChange,
  onBack,
  onOpen,
  onSelectCourse,
}: {
  course: (typeof studyCourses)[number];
  tab: StudyTab;
  onTabChange: (tab: StudyTab) => void;
  onBack: () => void;
  onOpen: (title: string) => void;
  onSelectCourse: (id: string) => void;
}) {
  const otherCourses = studyCourses.filter((item) => item.id !== course.id);
  const tabs = [
    { id: 'materials', label: 'Материалы' },
    { id: 'assignments', label: 'Задания' },
    { id: 'announcements', label: 'Объявления' },
  ];
  return (
    <>
      <header className="study-back">
        <button onClick={onBack} aria-label="Назад к курсам">
          <img src="/design-system/study/back.svg" alt="" />
        </button>
        Курс
      </header>
      <div className="study-stack">
        <div className="study-heading">
          <div>
            <h1>{course.name}</h1>
            <p>{course.teacher}</p>
            <small>ИТ-21 · 3 семестр</small>
          </div>
          {course.artwork === 'database' ? (
            <span className="study-icon">
              <img
                src="/design-system/artwork-database.svg"
                alt=""
                style={{ transform: 'scale(0.666667)' }}
              />
            </span>
          ) : (
            <StudyIcon name={course.artwork} />
          )}
          <CourseTabs
            items={tabs}
            selected={tab}
            onSelect={(id) => onTabChange(id as StudyTab)}
            label="Раздел курса"
            className="study-tabs"
          />
        </div>
        <div className="study-columns">
          <div className="study-stack">
            {tab === 'materials' && (
              <Panel title="Материалы курса">
                {studyMaterials.map((item) => (
                  <button className="study-row" key={item.title} onClick={() => onOpen(item.title)}>
                    <StudyIcon name={item.artwork} />
                    <span className="study-copy">
                      <strong>{item.title}</strong>
                      <small>{item.meta}</small>
                      {item.fresh && <span className="study-tag">Новое</span>}
                    </span>
                    <span className="study-arrow">→</span>
                  </button>
                ))}
              </Panel>
            )}
            {tab === 'assignments' &&
              ['К сдаче', 'Отправленные'].map((group) => (
                <Panel key={group} title={group}>
                  {studyAssignments
                    .filter((item) => (item.state === 'К сдаче') === (group === 'К сдаче'))
                    .map((item) => {
                      const today = item.due === 'Сегодня';
                      const tone = today
                        ? 'warning'
                        : item.state === 'К сдаче'
                          ? 'neutral'
                          : item.state === 'Проверено'
                            ? 'success'
                            : '';
                      return (
                        <button
                          className="study-row study-task"
                          key={item.title}
                          onClick={() => onOpen(item.title)}
                        >
                          <StudyIcon name={item.artwork} />
                          <span className="study-copy">
                            {item.title}
                            <small>{item.description}</small>
                            <span className={'study-tag ' + tone}>{item.state}</span>
                          </span>
                          <span className="study-due">
                            {today ? <span>{item.due}</span> : item.due}
                            <small>{item.time ?? '23:59'}</small>
                          </span>
                        </button>
                      );
                    })}
                </Panel>
              ))}
            {tab === 'announcements' && (
              <Panel title="Объявления">
                {studyAnnouncements.map((item) => (
                  <button className="study-row" key={item.title} onClick={() => onOpen(item.title)}>
                    <StudyIcon name="notice" />
                    <span className="study-copy">
                      <strong>{item.title}</strong>
                      <small>
                        {course.teacher} · {item.date}
                      </small>
                      {item.description}
                      {item.fresh && <span className="study-tag">Новое</span>}
                    </span>
                    <span className="study-arrow">→</span>
                  </button>
                ))}
              </Panel>
            )}
          </div>
          <aside className="study-panel">
            <h2>Другие курсы</h2>
            {otherCourses.map((item) => (
              <CourseButton key={item.id} compact course={item} onSelect={onSelectCourse} />
            ))}
          </aside>
        </div>
      </div>
    </>
  );
}
