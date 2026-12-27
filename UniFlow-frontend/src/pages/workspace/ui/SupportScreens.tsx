import { RowArrow } from '../../../shared/ui/RowArrow';
import { useEffect, useState, type ReactNode } from 'react';
import {
  portalDownloadAttachment,
  portalGetFaq,
  portalListThreads,
  type SupportDirectory,
  type Thread,
} from '../../../shared/api/academic.generated';
import { useData, type Api, type Member } from '../model/learning';
import { SupportForm, type AppealContext } from './SupportForm';
import './support-screens.css';

type Article = SupportDirectory['articles'][number];
type Props = {
  api: Api;
  groupId: number;
  userId: number;
  teacher?: boolean;
  authorName?: string;
  members?: Member[];
  initialThreadId?: number;
  initialView?: 'threads' | 'faq';
  onHelp: () => void;
  onBack: () => void;
  appeal?: AppealContext;
  reportProfile?: boolean;
};
const stages = {
  new: 'Новое',
  waiting: 'Нужен ваш ответ',
  progress: 'В работе',
  resolved: 'Решено',
  closed: 'Закрыто',
};
function date(value: string, withTime = false) {
  return new Date(value).toLocaleString('ru-RU', {
    timeZone: 'Europe/Kirov',
    day: 'numeric',
    month: 'short',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
}
function category(t: Thread) {
  return t.category ?? (t.gradeId ? 'Оценки' : 'Общий вопрос');
}
function meta(t: Thread) {
  return ['№ ' + t.id, category(t), t.messages.length ? date(t.messages[0].createdAt) : '']
    .filter(Boolean)
    .join(' · ');
}
function badge(t: Thread) {
  return <span className={'sp-badge ' + t.stage}>{stages[t.stage]}</span>;
}
function icon(name: string) {
  return (
    <span className="sp-icon">
      <img alt="" src={'/design-system/support/' + name + '.svg'} />
    </span>
  );
}
function Row({
  name,
  image,
  open,
  children,
}: {
  name: string;
  image: string;
  open: () => void;
  children?: ReactNode;
}) {
  return (
    <button className="sp-row" onClick={open}>
      {icon(image)}
      <span className="sp-copy">
        <strong>{name}</strong>
        {children}
      </span>
      <RowArrow />
    </button>
  );
}
function Help({
  title,
  text,
  label,
  action,
}: {
  title: string;
  text: string;
  label: string;
  action: () => void;
}) {
  return (
    <aside className="sp-card sp-stack">
      <h2>{title}</h2>
      <p>{text}</p>
      <button className="sp-secondary" onClick={action}>
        {label}
      </button>
    </aside>
  );
}
function matches(article: Article, query: string) {
  const words = [article.title, article.category, ...article.steps.flatMap((step) => [step.title, step.body])]
    .join(' ')
    .toLowerCase()
    .replaceAll('ё', 'е');
  return query.split(/\s+/).every((word) => {
    const term = word.replaceAll('ё', 'е');
    return words.includes(term) || (term.length > 4 && words.includes(term.replace(/[аяыиу]$/, '')));
  });
}

export default function SupportScreens({
  api,
  groupId,
  userId,
  teacher,
  authorName,
  members,
  initialThreadId,
  initialView = 'threads',
  onHelp,
  onBack,
  appeal,
  reportProfile = false,
}: Props) {
  const [preview, setPreview] = useState(false);
  const [creating, create] = useState(!!appeal || reportProfile);
  const [profileRequest, setProfileRequest] = useState(reportProfile);
  const [gradeRequest, setGradeRequest] = useState(appeal);
  const [selected, select] = useState<number | undefined>(initialThreadId);
  const [filter, setFilter] = useState('');
  const [section, setSection] = useState('');
  const [article, read] = useState<Article>();
  const faq = initialView === 'faq' && !creating && !selected;
  const directory = useData(api, faq || creating ? 'faq/' + groupId : '', (signal) =>
    portalGetFaq({ groupId }, api.token, signal),
  );
  const threads = useData(api, !faq && !creating ? 'threads/' + groupId : '', (signal) =>
    portalListThreads({ groupId }, api.token, signal),
  );
  const thread = threads?.find((t) => t.id === selected);
  const heading = creating
    ? preview
      ? 'Предпросмотр обращения'
      : 'Новое обращение'
    : selected
      ? 'Обращение'
      : article
        ? 'Ответ'
        : section
          ? 'FAQ'
          : '';
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [heading, selected]);
  function back() {
    api.clearFeedback();
    if (preview) return setPreview(false);
    if (creating && (gradeRequest || profileRequest)) return onBack();
    if (creating) return create(false);
    if (selected) {
      select(undefined);
      if (initialView === 'faq') onBack();
      return;
    }
    if (article) return read(undefined);
    if (section) return setSection('');
    onBack();
  }
  function begin() {
    api.clearFeedback();
    create(true);
  }
  function sent(id: number) {
    setPreview(false);
    create(false);
    setGradeRequest(undefined);
    setProfileRequest(false);
    select(id);
  }
  function download(messageId: number, fileIndex: number, name: string) {
    void api.run(
      async () => {
        const { content } = await portalDownloadAttachment({ groupId, messageId, fileIndex }, api.token);
        const bytes = Uint8Array.from(atob(content), (c) => c.charCodeAt(0));
        const url = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = name;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      },
      '',
      false,
    );
  }
  function list(title: string, active: boolean) {
    const items = threads!.filter((t) => (t.status === 'open') === active);
    return (
      <section className="sp-card sp-threads">
        <header>
          <h2>{title}</h2>
          <span>{items.length}</span>
          {active && (
            <button className="sp-primary sp-desktop" onClick={begin}>
              Создать обращение
            </button>
          )}
        </header>
        {items.map((t) => (
          <Row
            key={t.id}
            name={t.title}
            image="BulkMessageQuestion"
            open={() => {
              api.clearFeedback();
              select(t.id);
            }}
          >
            <small>{meta(t)}</small>
            {badge(t)}
          </Row>
        ))}
        {!items.length && <p>{active ? 'Активных обращений нет' : 'Завершённых обращений нет'}</p>}
      </section>
    );
  }
  function conversation(t: Thread) {
    return (
      <div className="sp-grid">
        <div className="sp-column">
          <section className="sp-card sp-stack">
            <h1>{t.title}</h1>
            <small>{meta(t)}</small>
            {badge(t)}
          </section>
          <section className="sp-card sp-chat">
            <h2>Переписка</h2>
            {t.messages.map((m) => {
              const mine = m.authorId === userId;
              const member = members?.find((item) => item.userId === m.authorId);
              const author = mine
                ? 'Вы'
                : member
                  ? [member.firstName, member.lastName].join(' ')
                  : teacher
                    ? 'Студент'
                    : 'Служба поддержки';
              return (
                <article className="sp-row" key={m.id}>
                  {icon(mine ? 'BulkProfile' : 'BulkMessageQuestion')}
                  <div className="sp-copy">
                    <strong>{author}</strong>
                    <small>{date(m.createdAt, true)}</small>
                    <p>{m.body}</p>
                    {m.attachments.map((file, i) => (
                      <button className="sp-secondary" key={i} onClick={() => download(m.id, i, file)}>
                        {file}
                      </button>
                    ))}
                  </div>
                </article>
              );
            })}
          </section>
          {t.status === 'open' && (
            <SupportForm
              api={api}
              groupId={groupId}
              categories={[]}
              teacher={teacher && userId !== t.userId}
              thread={t}
              onSent={sent}
            />
          )}
          {t.stage === 'resolved' && !teacher && (
            <Help
              title="Вопрос решён?"
              text="Если проблема сохраняется, сообщите об этом в новом обращении."
              label="Создать обращение"
              action={begin}
            />
          )}
        </div>
        <aside className="sp-card sp-stack">
          <h2>Сведения</h2>
          <small>Категория</small>
          <p>{category(t)}</p>
          <small>Ответственный</small>
          <p>{t.responsible ?? (t.gradeId ? 'Преподаватель курса' : 'Служба поддержки')}</p>
          {t.gradeId && t.status !== 'open' && (
            <p>{t.status === 'accepted' ? 'Апелляция удовлетворена' : 'Апелляция отклонена'}</p>
          )}
        </aside>
      </div>
    );
  }
  function knowledge({ articles }: SupportDirectory) {
    const query = filter.trim().toLowerCase();
    const categories = Array.from(new Set(articles.map((a) => a.category)));
    const entries = articles.filter((a) =>
      section ? a.category === section : query ? matches(a, query) : a.popular,
    );
    const index = !section && !article;
    const title = section || (query ? 'Результаты поиска' : 'Популярные вопросы');
    return (
      <>
        {index && (
          <section className="sp-card sp-control">
            <h1 className="sp-mobile">Помощь и FAQ</h1>
            <label className="sp-search">
              <img src="/design-system/support/OutlineSearchNormal.svg" alt="" />
              <input
                type="search"
                aria-label="Найти ответ на вопрос"
                placeholder="Найти ответ на вопрос"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              />
            </label>
          </section>
        )}
        <div className="sp-grid">
          <div className="sp-column">
            {article ? (
              <article className="sp-card sp-article">
                <small>{article.category}</small>
                <h1>{article.title}</h1>
                {article.steps.map((step) => (
                  <section key={step.title}>
                    <h2>{step.title}</h2>
                    <p>{step.body}</p>
                  </section>
                ))}
              </article>
            ) : (
              <>
                {!section && !query && (
                  <section className="sp-card">
                    <h2>Категории</h2>
                    {categories.map((name) => {
                      const group = articles.filter((a) => a.category === name);
                      return (
                        <Row
                          key={name}
                          name={name}
                          image={group[0].categoryIcon}
                          open={() => setSection(name)}
                        >
                          <small>
                            {group.length}{' '}
                            {group.length === 1 ? 'статья' : group.length < 5 ? 'статьи' : 'статей'}
                          </small>
                        </Row>
                      );
                    })}
                  </section>
                )}
                <section className="sp-card">
                  <header>
                    <h2>{title}</h2>
                    {(section || query) && <span>{entries.length}</span>}
                  </header>
                  {entries.map((a) => (
                    <Row name={a.title} image={a.icon} key={a.id} open={() => read(a)}>
                      {!section && <small>{a.category}</small>}
                    </Row>
                  ))}
                  {!entries.length && <p>Ничего не найдено</p>}
                </section>
              </>
            )}
          </div>
          <Help
            title={section && !article ? 'Нужна помощь?' : 'Не нашли ответ?'}
            text={
              article
                ? 'Если вопрос остался, создайте обращение. Мы передадим его ответственной службе.'
                : section
                  ? 'Если инструкции не помогли, напишите в поддержку.'
                  : 'Опишите вопрос и направьте его в службу поддержки.'
            }
            label="Создать обращение"
            action={begin}
          />
        </div>
      </>
    );
  }
  function content() {
    if (creating && directory)
      return (
        <div className={preview ? undefined : 'sp-grid'}>
          <SupportForm
            preview={preview}
            setPreview={teacher ? setPreview : undefined}
            authorName={authorName}
            api={api}
            groupId={groupId}
            categories={directory.categories}
            appeal={gradeRequest}
            initialTitle={profileRequest ? 'Ошибка в учебных данных' : ''}
            onSent={sent}
          />
          {!preview && (
            <Help
              title="Куда поступит обращение?"
              text={
                (gradeRequest ? 'Преподавателю курса.' : 'Преподавателям вашей учебной группы.') +
                ' Ответ и статус появятся в разделе «Обращения».'
              }
              label="Помощь и FAQ"
              action={
                initialView === 'faq'
                  ? () => {
                      api.clearFeedback();
                      create(false);
                      read(undefined);
                      setSection('');
                      setFilter('');
                    }
                  : onHelp
              }
            />
          )}
        </div>
      );
    if (faq && directory) return knowledge(directory);
    if (selected && threads) return thread ? conversation(thread) : <p>Обращение недоступно</p>;
    if (threads)
      return (
        <>
          <section className="sp-card sp-control sp-mobile">
            <h1>Обращения</h1>
            <button className="sp-primary" onClick={begin}>
              Создать обращение
            </button>
          </section>
          <div className="sp-grid">
            <div className="sp-column">
              {list('Активные', true)}
              {list('Завершённые', false)}
            </div>
            <Help
              title="Нужна помощь?"
              text="Возможно, ответ уже есть в базе знаний."
              label="Помощь и FAQ"
              action={onHelp}
            />
          </div>
        </>
      );
    if (!api.error)
      return (
        <div role="status" className="sp-card">
          Загрузка…
        </div>
      );
  }
  return (
    <div className={'support-screen' + (heading ? ' sp-nested' : '')}>
      {heading && (
        <header className="sp-heading">
          <button aria-label="Назад" onClick={back}>
            <img alt="" src="/design-system/support/OutlineArrowLeft.svg" />
          </button>
          {heading}
        </header>
      )}
      {api.error && (
        <div role="alert" className="sp-card">
          {api.error}
          {!threads && !directory && (
            <button className="sp-secondary" onClick={api.retry}>
              Повторить
            </button>
          )}
        </div>
      )}
      {api.message && (
        <div className="sp-card" role="status">
          {api.message}
        </div>
      )}
      {content()}
    </div>
  );
}
