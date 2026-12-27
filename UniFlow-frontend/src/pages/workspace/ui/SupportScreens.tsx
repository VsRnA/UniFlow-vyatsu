import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CircleHelp, LifeBuoy, MessageCircle, Plus, Send } from 'lucide-react';
import { dateTime, useData, type Api, type Member } from '../model/learning';
import type { Thread } from './Portal';
import './support-screens.css';

const statusLabel: Record<Thread['status'], string> = {
  open: 'Открыто',
  closed: 'Завершено',
  accepted: 'Удовлетворено',
  rejected: 'Отклонено',
};

type Props = {
  api: Api;
  base: string;
  userId: number;
  teacher?: boolean;
  members?: Member[];
  onBack?: () => void;
  onHelp?: () => void;
  reportProfile?: boolean;
  initialView?: 'threads' | 'faq';
};

type FaqCategory = 'Учёба и посещаемость' | 'Задания и оценки' | 'Аккаунт и доступ' | 'Техническая помощь';
type FaqLocation = { view: 'index' | 'category' | 'article'; category?: FaqCategory; article?: string };
type FaqArticle = { title: string; category: FaqCategory; steps: { title: string; body: string }[] };
const faqArticles: FaqArticle[] = [
  { title: 'Как отметить посещение занятия?', category: 'Учёба и посещаемость', steps: [
    { title: 'Откройте текущее занятие', body: 'На главной или в расписании нажмите «Отметиться», когда преподаватель откроет перекличку.' },
    { title: 'Отсканируйте QR-код', body: 'Разрешите доступ к камере и наведите её на код преподавателя.' },
    { title: 'Проверьте статус', body: 'После сканирования отметка ожидает подтверждения. История доступна в разделе «Посещаемость».' },
  ] },
  { title: 'Что делать, если расписание изменилось?', category: 'Учёба и посещаемость', steps: [
    { title: 'Откройте расписание', body: 'Проверьте предмет, время, корпус и аудиторию в актуальном расписании.' },
    { title: 'Проверьте уведомления', body: 'Об изменениях занятий появится уведомление в приложении.' },
    { title: 'Уточните информацию', body: 'Если данные не совпадают, создайте обращение в категории «Расписание».' },
  ] },
  { title: 'Что делать, если не согласен с оценкой?', category: 'Задания и оценки', steps: [
    { title: 'Откройте проверенную работу', body: 'Перейдите в задания или оценки и найдите результат проверки.' },
    { title: 'Уточните причину', body: 'Нажмите «Не согласна» и опишите, с чем именно вы не согласны. Данные работы будут приложены к обращению.' },
    { title: 'Следите за ответом', body: 'Ответ появится в разделе «Обращения». Изменение оценки выполняет уполномоченный сотрудник или преподаватель.' },
  ] },
  { title: 'Где найти материалы к экзамену?', category: 'Задания и оценки', steps: [
    { title: 'Перейдите к экзаменам', body: 'Откройте «Ещё» → «Оценки и экзамены» → «Экзамены».' },
    { title: 'Выберите дисциплину', body: 'Нажмите на нужный экзамен: в деталях доступны время, место и консультации.' },
    { title: 'Подготовьтесь', body: 'Откройте материалы преподавателя или тренировочный тест, если он добавлен.' },
  ] },
  { title: 'Как привязать другой мессенджер?', category: 'Аккаунт и доступ', steps: [
    { title: 'Откройте UniFlow через нужный канал', body: 'Запустите приложение из бота в MAX, VK или Telegram.' },
    { title: 'Подтвердите учётную запись', body: 'Следуйте инструкции привязки университетской записи. Используйте только свой вузовский аккаунт.' },
    { title: 'Проверьте подключение', body: 'Подключённые каналы отображаются в профиле.' },
  ] },
  { title: 'Не получается открыть файл', category: 'Техническая помощь', steps: [
    { title: 'Проверьте подключение', body: 'Убедитесь, что есть интернет, и повторно откройте материал.' },
    { title: 'Попробуйте загрузить файл', body: 'Если документ не открывается в просмотрщике, воспользуйтесь доступным действием скачивания.' },
    { title: 'Сообщите об ошибке', body: 'Создайте обращение и укажите название курса, материала и описание ошибки.' },
  ] },
];
const faqIcons: Record<FaqCategory, string> = {
  'Учёба и посещаемость': 'book',
  'Задания и оценки': 'award',
  'Аккаунт и доступ': 'info-circle',
  'Техническая помощь': 'message-question',
};
const faqIcon = (category: FaqCategory, title?: string) => <img src={`/design-system/figma-mobile/${title === 'Как отметить посещение занятия?' ? 'clock' : faqIcons[category]}.svg`} alt="" />;
const faqCategories: FaqCategory[] = ['Учёба и посещаемость', 'Задания и оценки', 'Аккаунт и доступ', 'Техническая помощь'];

export default function SupportScreens({ reportProfile = false, api, base, userId, teacher = false, members, onBack, onHelp, initialView = 'threads' }: Props) {
  const [selectedId, setSelectedId] = useState<number>();
  const [creating, setCreating] = useState(reportProfile);
  const [faq, setFaq] = useState<FaqLocation | undefined>(() => initialView === 'faq' ? { view: 'index' } : undefined);
  const [faqQuery, setFaqQuery] = useState('');
  const [formCategory, setFormCategory] = useState('');
  const [formTitle, setFormTitle] = useState(reportProfile ? 'Ошибка в учебных данных' : '');
  const [formBody, setFormBody] = useState('');
  const [returnFaq, setReturnFaq] = useState<FaqLocation>();
  const [articleReturn, setArticleReturn] = useState<FaqLocation>({ view: 'index' });
  useEffect(() => {
    setFaq(initialView === 'faq' ? { view: 'index' } : undefined);
  }, [initialView]);
  const path = base + 'threads';
  const threads = useData(api, !faq && !creating ? path : '', (signal) => api.get<Thread[]>(path, signal));
  const selected = threads?.find((thread) => thread.id === selectedId);
  const active = threads?.filter((thread) => thread.status === 'open') ?? [];
  const finished = threads?.filter((thread) => thread.status !== 'open') ?? [];
  const normalizedQuery = faqQuery.trim().toLocaleLowerCase('ru');
  const faqResults = faqArticles.filter((article) => !normalizedQuery || `${article.title} ${article.category} ${article.steps.map((step) => `${step.title} ${step.body}`).join(' ')}`.toLocaleLowerCase('ru').includes(normalizedQuery));
  const currentArticle = faq?.article ? faqArticles.find((article) => article.title === faq.article) : undefined;
  const showFaq = () => { setCreating(false); setSelectedId(undefined); setFaq({ view: 'index' }); setFaqQuery(''); };
  const openFaq = () => onHelp ? onHelp() : showFaq();

  function beginCreate(category = '') {
    api.clearFeedback();
    setReturnFaq(faq);
    setFormCategory(category);
    setFormTitle('');
    setFormBody('');
    setFaq(undefined);
    setCreating(true);
  }

  function openArticle(article: FaqArticle) {
    setArticleReturn(faq?.view === 'category' ? faq : { view: 'index' });
    setFaq({ view: 'article', category: article.category, article: article.title });
  }

  async function createThread(form: HTMLFormElement) {
    const data = new FormData(form);
    const category = String(data.get('category') || 'Общий вопрос');
    const title = String(data.get('title') || '').trim();
    const body = String(data.get('body') || '').trim();
    const saved = await api.save(base + 'support', { title: `${category}: ${title}`, body }, 'POST', 'Обращение отправлено');
    if (saved) {
      setCreating(false);
      setReturnFaq(undefined);
      setFormTitle('');
      setFormBody('');
      form.reset();
    }
  }

  function displayName(id: number) {
    if (id === userId) return 'Вы';
    const member = members?.find((item) => item.userId === id);
    return member ? `${member.firstName} ${member.lastName}` : teacher ? `Пользователь №${id}` : 'Преподаватель';
  }

  function faqScreen() {
    if (!faq) return null;
    if (faq.view === 'article' && currentArticle) return <main className="support-screen support-faq-screen">
      <header className="support-subheader"><button className="support-back" onClick={() => setFaq(articleReturn)} aria-label="Назад"><ArrowLeft size={18}/></button><div><span className="support-eyebrow">{currentArticle.category}</span><h1>{currentArticle.title}</h1></div></header>
      <div className="support-faq-layout"><article className="support-card support-faq-article">{currentArticle.steps.map((step) => <section key={step.title}><h2>{step.title}</h2><p>{step.body}</p></section>)}</article><aside className="support-card support-help-card"><span className="support-help-icon"><LifeBuoy size={22}/></span><h2>Не нашли ответ?</h2><p>Если вопрос остался, создайте обращение. Мы передадим его ответственной службе.</p><button className="support-primary" onClick={() => beginCreate(currentArticle.category)}><Plus size={16}/>Создать обращение</button></aside></div>
    </main>;
    if (faq.view === 'category' && faq.category) {
      const entries = faqArticles.filter((article) => article.category === faq.category);
      return <main className="support-screen support-faq-screen"><header className="support-subheader"><button className="support-back" onClick={() => setFaq({ view: 'index' })} aria-label="К категориям"><ArrowLeft size={18}/></button><div><span className="support-eyebrow">ПОМОЩЬ И FAQ</span><h1>{faq.category}</h1></div></header><div className="support-faq-layout"><section className="support-list-section"><header><h2>Вопросы</h2><span>{entries.length}</span></header><div className="support-list">{entries.map((article) => <button className="support-thread-row" key={article.title} onClick={() => openArticle(article)}><span className="support-thread-icon">{faqIcon(article.category, article.title)}</span><span className="support-thread-copy"><strong>{article.title}</strong><small>{article.category}</small></span><ArrowRight size={17}/></button>)}</div></section><aside className="support-card support-help-card"><span className="support-help-icon"><LifeBuoy size={22}/></span><h2>Нужна помощь?</h2><p>Если ответ не помог, напишите в службу поддержки.</p><button className="support-primary" onClick={() => beginCreate(faq.category)}><Plus size={16}/>Создать обращение</button></aside></div></main>;
    }
    return <main className="support-screen support-faq-screen support-faq-index"><div className="support-faq-search-card"><header className="support-page-header">{onBack && <button className="support-back" onClick={onBack} aria-label="Назад"><ArrowLeft size={18}/></button>}<div><span className="support-eyebrow">ПОМОЩЬ И FAQ</span><h1>Помощь и FAQ</h1></div></header><label className="support-search"><img src="/design-system/figma-mobile/search-normal.svg" width="20" height="20" alt=""/><input aria-label="Поиск по UniFlow" value={faqQuery} onChange={(event) => setFaqQuery(event.target.value)} placeholder="Найти ответ на вопрос"/>{faqQuery && <button type="button" onClick={() => setFaqQuery('')} aria-label="Очистить поиск">×</button>}</label></div>
      {normalizedQuery ? <section className="support-list-section support-faq-search-results"><header><h2>Результаты поиска</h2><span>{faqResults.length}</span></header>{faqResults.length ? faqResults.map((article) => <button className="support-thread-row" key={article.title} onClick={() => openArticle(article)}><span className="support-thread-icon">{faqIcon(article.category, article.title)}</span><span className="support-thread-copy"><strong>{article.title}</strong><small>{article.category}</small></span><ArrowRight size={17}/></button>) : <div className="support-empty"><span><CircleHelp size={20}/></span><p>Ничего не найдено</p></div>}</section> : <><section className="support-list-section support-faq-categories"><header><h2>Категории</h2></header><div className="support-list">{faqCategories.map((category) => <button className="support-thread-row" key={category} onClick={() => setFaq({ view: 'category', category })}><span className="support-thread-icon">{faqIcon(category)}</span><span className="support-thread-copy"><strong>{category}</strong><small>{faqArticles.filter((article) => article.category === category).length} {faqArticles.filter((article) => article.category === category).length === 1 ? 'статья' : 'статьи'}</small></span><ArrowRight size={17}/></button>)}</div></section><section className="support-list-section support-faq-popular"><header><h2>Популярные вопросы</h2></header><div className="support-list">{faqArticles.filter((article) => ['Как отметить посещение занятия?', 'Что делать, если не согласен с оценкой?', 'Как привязать другой мессенджер?'].includes(article.title)).map((article) => <button className="support-thread-row" key={article.title} onClick={() => openArticle(article)}><span className="support-thread-icon">{faqIcon(article.category, article.title)}</span><span className="support-thread-copy"><strong>{article.title}</strong><small>{article.category}</small></span><ArrowRight size={17}/></button>)}</div></section></>}
      <section className="support-card support-faq-cta"><h2>Не нашли ответ?</h2><p>Опишите вопрос и направьте его в службу поддержки.</p><button className="support-primary" onClick={() => beginCreate()}><Plus size={16}/>Создать обращение</button></section>
    </main>;
  }

  if (faq) return faqScreen();

  if (creating) return <main className="support-screen">
    <header className="support-subheader">
      <button className="support-back" onClick={() => { api.clearFeedback(); setCreating(false); setFaq(returnFaq); }} aria-label="Назад"><ArrowLeft size={18}/></button>
      <div><span className="support-eyebrow">ПОДДЕРЖКА</span><h1>Новое обращение</h1></div>
    </header>
    <div className="support-create-layout">
      <form className="support-card support-form" onSubmit={(event) => { event.preventDefault(); void createThread(event.currentTarget); }}>
        <h2>О чём ваше обращение?</h2>
        <label>Категория
          <select name="category" value={formCategory} onChange={(event) => setFormCategory(event.target.value)} required>
            <option value="" disabled>Выберите категорию</option><option>Общий вопрос</option>{faqCategories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        <label>Тема<input name="title" maxLength={Math.max(1, 180 - formCategory.length - 2)} value={formTitle} onChange={(event) => setFormTitle(event.target.value)} required placeholder="Кратко опишите вопрос" /></label>
        <label>Описание<textarea name="body" rows={5} maxLength={4000} value={formBody} onChange={(event) => setFormBody(event.target.value)} required placeholder="Опишите ситуацию подробнее" /></label>
        <p className="support-hint">Обращение поступит преподавателям вашей учебной группы. Вложения пока не поддерживаются.</p>{formTitle.length + formCategory.length + 2 > 180 && <p className="support-error" role="alert">Сократите тему с учётом выбранной категории.</p>}
        {api.error && <p className="support-error" role="alert">{api.error}</p>}
        {api.message && <p className="support-success" role="status">{api.message}</p>}
        <button className="support-primary" disabled={api.busy || !formCategory || !formTitle.trim() || !formBody.trim() || formTitle.length + formCategory.length + 2 > 180}>{api.busy ? 'Отправляем…' : 'Отправить обращение'}</button>
      </form>
      <aside className="support-card support-help-card"><span className="support-help-icon"><CircleHelp size={22}/></span><h2>Куда поступит обращение?</h2><p>Сообщение увидят преподаватели вашей учебной группы. Ответ появится в этом разделе.</p><button className="support-secondary" onClick={openFaq}><LifeBuoy size={16}/>Помощь и FAQ</button></aside>
    </div>
  </main>;

  if (selected) return <main className="support-screen">
    <header className="support-subheader">
      <button className="support-back" onClick={() => { api.clearFeedback(); setSelectedId(undefined); }} aria-label="К обращениям"><ArrowLeft size={18}/></button>
      <div><span className="support-eyebrow">ОБРАЩЕНИЕ №{selected.id}</span><h1>{selected.title}</h1></div>
      <span className={`support-status support-status--${selected.status}`}>{statusLabel[selected.status]}</span>
    </header>
    <section className="support-card support-conversation">
      {selected.messages.map((message, index) => <article className={`support-message ${message.authorId === userId ? 'support-message--mine' : ''}`} key={`${selected.id}-${index}`}>
        <div className="support-message-meta"><strong>{displayName(message.authorId)}</strong><time>{dateTime(message.createdAt)}</time></div><p>{message.body}</p>
      </article>)}
      {selected.status === 'open' && <form className="support-reply" onSubmit={(event) => { event.preventDefault(); const form = event.currentTarget; const data = new FormData(form); void api.save(base + 'replies', { threadId: selected.id, body: data.get('body') }, 'POST', 'Ответ отправлен').then((ok) => { if (ok) form.reset(); }); }}>
        <label className="sr-only" htmlFor="support-reply">Ваш ответ</label><textarea id="support-reply" name="body" rows={3} maxLength={4000} required placeholder="Напишите ответ…"/><button className="support-primary" disabled={api.busy}><Send size={16}/>{api.busy ? 'Отправляем…' : 'Отправить'}</button>
      </form>}
      {api.error && <p className="support-error" role="alert">{api.error}</p>}{api.message && <p className="support-success" role="status">{api.message}</p>}
    </section>
  </main>;

  function list(heading: string, items: Thread[], icon: boolean) {
    return <section className="support-list-section"><header><h2>{heading}</h2><span>{items.length}</span></header>{items.length ? <div className="support-list">{items.map((thread) => <button className="support-thread-row" key={thread.id} onClick={() => setSelectedId(thread.id)}><span className="support-thread-icon"><MessageCircle size={18}/></span><span className="support-thread-copy"><strong>{thread.title}</strong><small>{thread.messages.at(-1)?.body || (thread.gradeId ? `Апелляция по оценке №${thread.gradeId}` : 'Обращение в поддержку')}</small><small>{thread.messages.at(-1) ? dateTime(thread.messages.at(-1)!.createdAt) : 'Без сообщений'}</small></span><span className={`support-status support-status--${thread.status}`}>{statusLabel[thread.status]}</span><ArrowRight size={17}/></button>)}</div> : <div className="support-empty"><span><MessageCircle size={20}/></span><p>{icon ? 'Активных обращений нет' : 'Завершённых обращений нет'}</p></div>}</section>;
  }

  return <main className="support-screen">
    <header className="support-page-header">{onBack && <button className="support-back" onClick={onBack} aria-label="Назад"><ArrowLeft size={18}/></button>}<div><span className="support-eyebrow">ВОПРОСЫ И ОТВЕТЫ</span><h1>Обращения</h1></div><button className="support-primary support-create-button" onClick={() => beginCreate()}><Plus size={17}/>Создать обращение</button></header>
    {api.message && <p className="support-success" role="status">{api.message}</p>}
    {api.error && !threads && <div className="support-card support-error" role="alert">Не удалось загрузить обращения: {api.error}<button className="support-secondary" onClick={api.retry}>Повторить</button></div>}
    {!threads && !api.error && <div className="support-card support-loading" aria-label="Загрузка обращений"><span/><span/><span/></div>}
    {threads && <div className="support-layout"><div className="support-threads">{list('Активные', active, true)}{list('Завершённые', finished, false)}</div><aside className="support-card support-help-card"><span className="support-help-icon"><LifeBuoy size={22}/></span><h2>Нужна помощь?</h2><p>Напишите преподавателям группы. Ответ появится в списке обращений.</p><button className="support-secondary" onClick={openFaq}><CircleHelp size={16}/>Помощь и FAQ</button></aside></div>}
    {threads && <section className="support-card support-mobile-help"><h2>Нужна помощь?</h2><p>Опишите вопрос и направьте его в службу поддержки.</p><button className="support-secondary" onClick={openFaq}><CircleHelp size={16}/>Помощь и FAQ</button></section>}

  </main>;
}
