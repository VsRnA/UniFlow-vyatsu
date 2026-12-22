import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { LayoutDashboard, CalendarDays, BookOpen, ClipboardCheck, GraduationCap, CalendarRange, MessagesSquare, Search, ChartNoAxesCombined, Bell, ChevronRight, ChevronLeft, Clock3, X, Settings, FileText, UserRound, Sparkles, CircleHelp, PanelTop, CheckCircle2 } from 'lucide-react';
import { lessons, assignments, events } from './data';
import './style.css';

const nav = [
 { id:'day', label:'Мой день', icon:LayoutDashboard },
 { id:'schedule', label:'Расписание', icon:CalendarDays },
 { id:'courses', label:'Учёба', icon:BookOpen },
 { id:'attendance', label:'Посещаемость', icon:ClipboardCheck },
 { id:'exams', label:'Экзамены', icon:GraduationCap },
 { id:'events', label:'События', icon:CalendarRange },
 { id:'requests', label:'Обращения', icon:MessagesSquare },
 { id:'grades', label:'Баллы', icon:ChartNoAxesCombined },
 { id:'faq', label:'Справка', icon:CircleHelp },
] as const;
type Page = typeof nav[number]['id'] | 'settings' | 'notifications' | 'search' | 'quick';
const days = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
const titles: Record<Page,string> = { day:'Главная', schedule:'Расписание', courses:'Учёба', attendance:'Посещаемость', exams:'Экзамены', events:'События', requests:'Обращения', grades:'Баллы', faq:'Справка', settings:'Настройки', notifications:'Уведомления', search:'Поиск', quick:'Быстрый доступ' };
const stories = [
 {title:'В ВятГУ состоится IT-хакатон по разработке сервисов MAX',category:'21 декабря · События',image:'/news/hackathon.webp',body:'Вятский государственный университет запускает IT-хакатон, посвящённый разработке сервисов для цифровой платформы MAX.',url:'https://www.vyatsu.ru/news/v-vyatguostoitsya-it-khakaton-po-razrabotke-servisov-max/'},
 {title:'Студенты ВятГУ защитили проект «Заводыч»',category:'21 декабря · Студенческие проекты',image:'/news/zavodych.webp',body:'Студенческий проект был представлен экспертам в рамках Всероссийского конкурса студенческих инициатив.',url:'https://www.vyatsu.ru/'},
 {title:'Всё о нашей нескучной жизни',category:'Студенческая жизнь',image:'/news/student-life.svg',body:'Новости студенческой жизни, мероприятия, проекты и инициативы студентов ВятГУ. Демонстрационная публикация.',url:'https://www.vyatsu.ru/'},
];
function App(){
 const [page,setPage]=useState<Page>('day');
 const [returnPage,setReturnPage]=useState<Page>('day');
 const [role,setRole]=useState<'Студент'|'Преподаватель'>('Студент');
 const [day,setDay]=useState(0);
 const [week,setWeek]=useState(0);
 const [detail,setDetail]=useState<{title:string; body:string; action?:string; url?:string}|null>(null);
 const [query,setQuery]=useState('');
 const [submitted,setSubmitted]=useState<string[]>([]);
 const [marked,setMarked]=useState(false);
 const [saved,setSaved]=useState(false);
 const [requestText,setRequestText]=useState('');
 const [requests,setRequests]=useState<string[]>(['Справка об обучении']);
 const [notifications,setNotifications]=useState(true);
 const [tab,setTab]=useState('Задания');
 const [subject,setSubject]=useState<string|null>(null);
 const [filter,setFilter]=useState('Все');
 const [reports,setReports]=useState<Record<string,string>>({});
 const [marks,setMarks]=useState<Record<string,string>>({});
 const [newsIndex,setNewsIndex]=useState(0);
 const swipeStart=React.useRef<number|null>(null);
 const swiped=React.useRef(false);
 const [attOpen,setAttOpen]=useState(false);
 const [toast,setToast]=useState('');
 const dateAt=(offset:number)=>new Date(2026,11,21+offset);
 const dateLabel=(offset:number)=>dateAt(offset).toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
 const go=(p:Page)=>{if(p==='day'){setDay(0);setWeek(0)}if(p==='notifications'&&page!=='notifications')setReturnPage(page);setPage(p);if(p!=='notifications'){setSubject(null);setTab('Задания');setFilter('Все')};setDetail(null);setQuery('');window.scrollTo(0,0)};
 const flash=(s:string)=>{setToast(s);window.setTimeout(()=>setToast(''),2500)};
 const openLesson=(l:typeof lessons[number])=>setDetail({title:l.title,body:l.type+' · '+l.time+' · '+l.room+' · '+l.teacher,action:'Посещаемость'});
 const openAssignment=(a:typeof assignments[number])=>setDetail({title:a.title,body:a.course+' · Срок: '+a.deadline+'\nПодготовьте работу и отметьте её как сданную в прототипе.',action:'Сдать работу'});
 const lessonRow=(l:typeof lessons[number],i:number)=><button className="lesson" key={l.title} onClick={()=>openLesson(l)}>
  <div className="time"><b>{l.time.split(' — ')[0]}</b></div>
  <div className="min-w-0 flex-1 text-left"><strong>{l.title}</strong><div className="muted small">{l.type} · {l.room}</div></div><ChevronRight size={17} className="dim"/>
 </button>;
 const assignmentRow=(a:typeof assignments[number])=><button className="task" key={a.title} onClick={()=>openAssignment(a)}><div className="task-icon"><FileText size={19}/></div><div className="min-w-0 flex-1 text-left"><strong>{a.title}</strong><div className="muted small">{a.course}</div><span className="deadline"><Clock3 size={13}/> {submitted.includes(a.title)?'Сдано':a.deadline}</span></div><ChevronRight size={16} className="dim"/></button>;
 const weekDays=()=> <div className="daystrip">{days.map((d,i)=><button key={d} className={day===i?'selected':''} onClick={()=>setDay(i)}><span>{d}</span><b>{dateAt(i+week*7).getDate()}</b></button>)}</div>;
 const actionItems=[...nav.map(n=>n.label),...lessons.map(l=>l.title),...assignments.map(a=>a.title)];
 const currentStory=stories[newsIndex];
 const handleNewsTouchStart=(event:React.TouchEvent<HTMLButtonElement>)=>{
  swipeStart.current=event.touches[0].clientX;
  swiped.current=false;
 };
 const handleNewsTouchEnd=(event:React.TouchEvent<HTMLButtonElement>)=>{
  if(swipeStart.current===null)return;
  const distance=event.changedTouches[0].clientX-swipeStart.current;
  if(Math.abs(distance)>40){
   swiped.current=true;
   setNewsIndex(index=>Math.max(0,Math.min(stories.length-1,index+(distance<0?1:-1))));
  }
  swipeStart.current=null;
 };
 return <div className="shell">
  <aside className="sidebar">
   <button className="brand" onClick={()=>go('day')}><span className="brand-icon">U</span><span>UniFlow</span></button>
   <div className="side-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>
   <nav className="side-nav">{nav.map(n=><button key={n.id} className={page===n.id?'active':''} onClick={()=>go(n.id)}><n.icon size={20}/>{n.label}</button>)}</nav>
   <button className="profile" onClick={()=>go('settings')}><span className="avatar">АК</span><span className="text-left"><b>Алексей Климов</b><small>{role} · ИТ-21</small></span><Settings size={17}/></button>
  </aside>
  <main className="main">
   <header className={page==='day'?'top home-top':'top app-top'}>
    <button className="mobile-brand" onClick={()=>go('day')}><span className="brand-icon">U</span><span>UniFlow</span></button>
    <button className="icon-btn header-bell relative" aria-label="Уведомления" onClick={()=>go('notifications')}><Bell size={21}/><i className="dot"/></button>
    <button className="icon-btn header-profile" aria-label="Профиль" onClick={()=>go('settings')}><UserRound size={22}/></button>
   </header>
   <div className="content">
    {page==='notifications'&&<button className="back-link notification-back" onClick={()=>setPage(returnPage)}><ChevronLeft size={18}/> Назад</button>}
    {page!=='day'&&<div className="heading"><div><h1>{titles[page]}</h1></div></div>}
    {page==='day'&&<div className="home-view compact-home">
      <section className="home-news">
       <div className="section-head"><h2>Новости ВятГУ</h2><button className="text-link" onClick={()=>setDetail({title:'Новости ВятГУ',body:'Все актуальные новости университета',url:'https://www.vyatsu.ru/'})}>Все новости <ChevronRight size={15}/></button></div>
       <button className="featured-news home-featured" onClick={()=>setDetail({title:currentStory.title,body:currentStory.body,url:currentStory.url})}><img src={currentStory.image} alt=""/><span className="featured-copy"><small>{currentStory.category}</small><strong>{currentStory.title}</strong><span>Открыть новость <ChevronRight size={15}/></span></span></button>
       <div className="news-pages" aria-label="Выбор новости">{stories.map((s,i)=><button key={s.title} className={i===newsIndex?'current':''} aria-label={'Новость '+(i+1)} aria-pressed={i===newsIndex} onClick={()=>setNewsIndex(i)}/>)}</div>
      </section>
      <div className="home-widgets">
        <section className="deadline-panel"><div className="section-head"><div><p className="section-kicker">УЧЁБА</p><h2>Скоро сдать</h2></div><button className="text-link" onClick={()=>go('courses')}>Все <ChevronRight size={15}/></button></div>{assignments.filter(a=>a.status==='К сдаче'&&!submitted.includes(a.title)).map(a=><button className="deadline-row" key={a.title} onClick={()=>openAssignment(a)}><span className="due-mark"><b>{a.deadline.split(' ')[0]}</b><small>{a.deadline.split(' ')[1]?.replace(',','')}</small></span><span className="deadline-copy"><strong>{a.title}</strong><small>{a.course}</small><em><Clock3 size={13}/>{a.deadline.split(', ')[1]}</em></span><ChevronRight size={16}/></button>)}</section>
        <section className="quick-actions"><div className="section-head"><h2>Быстрый доступ</h2></div>{[{label:'Посещаемость',icon:ClipboardCheck,page:'attendance' as Page},{label:'Обращения',icon:MessagesSquare,page:'requests' as Page}].map(item=><button className="quick-action" key={item.label} onClick={()=>go(item.page)}><span><item.icon size={18}/></span>{item.label}<ChevronRight size={16}/></button>)}</section>
      </div>
    </div>}
    {page==='schedule'&&<section className="panel"><div className="section-head"><h2>{dateLabel(week*7)} — {dateLabel(week*7+6)}</h2><div className="flex gap-2"><button className="icon-btn" onClick={()=>setWeek(w=>w-1)} aria-label="Предыдущая неделя"><ChevronLeft size={18}/></button><button className="icon-btn" onClick={()=>setWeek(w=>w+1)} aria-label="Следующая неделя"><ChevronRight size={18}/></button></div></div>{weekDays()}<h3 className="subhead">{days[day]}, {dateLabel(day+week*7)}</h3>{day>=0&&day<5?lessons.slice(0,day===2?2:3).map(lessonRow):<p className="empty">Занятий нет</p>}</section>}
    {page==='courses'&&(!subject?<section className="panel subject-list">
      <div className="section-head"><h2>Мои предметы</h2><span className="count">{lessons.length} предмета</span></div>
      {lessons.map(l=><button className="subject-row" key={l.title} onClick={()=>{setSubject(l.title);setTab('Задания');setFilter('Все')}}>
       <span className="subject-icon"><BookOpen size={20}/></span><span className="flex-1 text-left"><strong>{l.title}</strong><small>{l.teacher} · {assignments.filter(a=>a.course===l.title&&a.status==='К сдаче'&&!submitted.includes(a.title)).length} к сдаче</small></span><ChevronRight size={18}/>
      </button>)}
     </section>:<section className="panel">
      <button className="back-link" onClick={()=>setSubject(null)}><ChevronLeft size={16}/> Все предметы</button>
      <h2 className="subject-title">{subject}</h2><p className="muted small">{lessons.find(l=>l.title===subject)?.teacher}</p>
      <div className="tabs subject-tabs">{['Задания','Материалы','Отчёты'].map(t=><button className={tab===t?'chosen':''} onClick={()=>{setTab(t);setFilter('Все')}} key={t}>{t}</button>)}</div>
      {tab==='Задания'&&<><div className="filters">{['Все','К сдаче','Сдано'].map(f=><button key={f} className={filter===f?'chosen-filter':''} onClick={()=>setFilter(f)}>{f}</button>)}</div>
       {assignments.filter(a=>a.course===subject&&(filter==='Все'||(filter==='Сдано'?submitted.includes(a.title)||a.status==='Принято':a.status==='К сдаче'&&!submitted.includes(a.title)))).map(assignmentRow)}
       {!assignments.some(a=>a.course===subject&&(filter==='Все'||(filter==='Сдано'?submitted.includes(a.title)||a.status==='Принято':a.status==='К сдаче'&&!submitted.includes(a.title))))&&<p className="empty">Нет заданий с выбранным статусом</p>}</>}
      {tab==='Материалы'&&['Лекция 1. Введение','Лекция 2. Основные понятия','Практическое занятие 1'].map(m=><button className="resource-row" key={m} onClick={()=>setDetail({title:m,body:subject+' · Конспект и методические материалы'})}><span><strong>{m}</strong><small>Конспект · {subject}</small></span><ChevronRight size={17}/></button>)}
      {tab==='Отчёты'&&<>
       {['Лабораторная работа № 1','Лабораторная работа № 2','Контрольная работа № 1'].map(work=>{
        const key=subject+' / '+work;
        const status=marks[key]!==undefined?'Оценено · '+marks[key]:reports[key]?'На проверке':'Не сдано';
        return <div className="work-row" key={key}><div className="resource-row"><span><strong>{work}</strong><small>{status}</small></span></div>
         {role==='Студент'?<label className="upload-label">{reports[key]?'Заменить файл':'Прикрепить отчёт'}<input type="file" onChange={e=>{const f=e.target.files?.[0];if(f){setReports({...reports,[key]:f.name});setMarks(prev=>{const next={...prev};delete next[key];return next});flash('Отчёт прикреплён')}}}/></label>:<form className="grade-form" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget);setMarks({...marks,[key]:String(f.get('score'))});flash('Оценка сохранена')}}><input name="score" type="number" min="0" max="100" required placeholder="Балл"/><button className="primary">Оценить</button></form>}
         {reports[key]&&<small className="muted">{reports[key]}</small>}
        </div>
       })}
      </>}
     </section>)}
    {page==='attendance'&&<section className="panel"><div className="section-head"><h2>{role==='Студент'?'Отметка на занятии':'Перекличка'}</h2><span className="pill">Открыта</span></div><strong>Базы данных</strong><p className="muted">Сегодня · 10:40 — 12:10 · Ауд. 204</p>{role==='Студент'?<button className="primary" disabled={marked} onClick={()=>{setMarked(true);flash('Отметка сохранена')}}>{marked?'Вы отмечены':'Отметиться'}</button>:<><button className="primary" onClick={()=>setAttOpen(!attOpen)}>{attOpen?'Закрыть перекличку':'Начать перекличку'}</button>{['Алексей Климов','Мария Орлова','Иван Смирнов'].map(n=><label className="setting" key={n}>{n}<select defaultValue="Ожидает"><option>Ожидает</option><option>Присутствует</option><option>Отсутствует</option></select></label>)}</>}</section>}
    {page==='exams'&&<section className="panel"><h2>Предстоящие экзамены</h2>{lessons.slice(0,2).map((l,i)=><button className="task" key={l.title} onClick={()=>setDetail({title:l.title,body:'Экзамен · '+(12+i*3)+' января, 10:00 · '+l.room})}><div className={'lesson-mark '+l.color}>{l.short}</div><div className="text-left"><strong>{l.title}</strong><div className="muted small">{12+i*3} января · 10:00 · {l.room}</div></div></button>)}</section>}
    {page==='events'&&<section className="panel"><h2>Афиша</h2>{events.map(e=><button className="task" key={e.title} onClick={()=>setDetail({title:e.title,body:e.date+' · '+e.place,action:'Сохранить'})}><div className="task-icon"><CalendarRange size={20}/></div><div className="text-left"><strong>{e.title}</strong><div className="muted small">{e.date} · {e.place}</div></div></button>)}</section>}
    {page==='requests'&&<section className="panel"><h2>Мои обращения</h2>{requests.map((r,i)=><button className="task" key={i} onClick={()=>setDetail({title:r,body:'Обращение в деканат · На рассмотрении'})}><FileText size={19}/><strong>{r}</strong><span className="pill">На рассмотрении</span></button>)}<form onSubmit={e=>{e.preventDefault();if(requestText.trim()){setRequests([requestText.trim(),...requests]);setRequestText('');flash('Обращение создано')}}}><label className="field">Новое обращение<input value={requestText} onChange={e=>setRequestText(e.target.value)} placeholder="Краткая тема обращения" required/></label><button className="primary">Отправить</button></form></section>}
    {page==='grades'&&<section className="panel"><h2>Учебный прогресс</h2>{lessons.map((l,i)=><div className="grade" key={l.title}><strong>{l.title}</strong><b>{[72,84,91][i]} / 100</b><div><span style={{width:[72,84,91][i]+'%'}}/></div></div>)}</section>}
    {page==='faq'&&<section className="panel"><h2>Частые вопросы</h2>{[['Как изменить группу?','Откройте настройки профиля и выберите группу.'],['Как сдать работу?','Откройте Учёба → Задания и выберите нужную работу.'],['Куда обратиться за справкой?','Создайте обращение в разделе «Обращения».']].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>}
    {page==='settings'&&<section className="panel"><h2>Профиль</h2><p className="settings-note muted">Демо-режим. Изменения хранятся до перезагрузки страницы.</p><div className="setting"><UserRound size={20}/> Алексей Климов</div><label className="field">Роль в прототипе<select value={role} onChange={e=>setRole(e.target.value as typeof role)}><option>Студент</option><option>Преподаватель</option></select></label><div className="setting">Группа <b>ИТ-21</b></div><label className="setting">Уведомления<input type="checkbox" checked={notifications} onChange={e=>setNotifications(e.target.checked)}/></label></section>}
    {page==='notifications'&&<section className="panel"><h2>Последние уведомления</h2>{['Изменена аудитория: Базы данных','Новое задание: Лабораторная работа № 4'].map((n,i)=><button className="task" key={n} onClick={()=>go(i?'courses':'schedule')}><Bell size={19}/><div className="text-left"><strong>{n}</strong><div className="muted small">Сегодня</div></div></button>)}</section>}
    {page==='search'&&<section className="panel"><input className="search-field" autoFocus placeholder="Предмет, раздел или задание" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&actionItems.filter(x=>x.toLowerCase().includes(query.toLowerCase())).map(x=><button className="task" key={x} onClick={()=>{const n=nav.find(n=>n.label===x);if(n)go(n.id);else setDetail({title:x,body:'Результат поиска в UniFlow'})}}><Search size={16}/><strong>{x}</strong></button>)}</section>}
  {page==='quick'&&<div className="quick-page"><section className="panel sections-list"><button className="resource-row" onClick={()=>go('search')}><strong>Поиск</strong><ChevronRight size={17}/></button>{nav.filter(n=>['attendance','exams','events','requests','grades','faq'].includes(n.id)).map(n=><button className="resource-row" key={n.id} onClick={()=>go(n.id)}><strong>{n.label}</strong><ChevronRight size={17}/></button>)}</section></div>}
   </div>
  </main>
  <nav className="bottom" aria-label="Основная навигация">{[{id:'day',label:'Главная',icon:LayoutDashboard},{id:'schedule',label:'Расписание',icon:CalendarDays},{id:'quick',label:'Разделы',icon:PanelTop},{id:'courses',label:'Учёба',icon:BookOpen},{id:'settings',label:'Профиль',icon:UserRound}].map(n=><button key={n.id} className={(page===n.id?'active ':'')+(n.id==='quick'?'center-nav':'')} aria-current={page===n.id?'page':undefined} onClick={()=>go(n.id as Page)}><span className="nav-indicator"><n.icon size={21}/></span><span>{n.label}</span></button>)}</nav>
  {detail&&<div className="overlay" onClick={()=>setDetail(null)}><div className="sheet" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}><div className="handle"/><button className="close icon-btn" onClick={()=>setDetail(null)} aria-label="Закрыть"><X size={19}/></button><div className="eyebrow">UNIFLOW</div><h2>{detail.title}</h2><p className="detail-body">{detail.body}</p>{detail.url&&<a className="source-link" href={detail.url} target="_blank" rel="noreferrer">На сайт ВятГУ <ChevronRight size={15}/></a>}{detail.action&&<button className="primary w-full" onClick={()=>{if(detail.action==='Посещаемость')go('attendance');else if(detail.action==='Сдать работу'){setSubmitted([...submitted,detail.title]);setDetail(null);flash('Работа отмечена как сданная')}else{setSaved(true);setDetail(null);flash('Событие сохранено')}}}>{detail.action==='Сохранить'&&saved?'Сохранено':detail.action}</button>}</div></div>}
  {toast&&<div className="toast"><CheckCircle2 size={17}/> {toast}</div>}
 </div>
}
createRoot(document.getElementById('root')!).render(<App/>);
