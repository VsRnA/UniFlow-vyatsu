import { AssistantAttachments, type Attachment } from './AssistantAttachments';
import Markdown from 'react-markdown';
import { useStudySummary, type SummaryReply } from './useStudySummary';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useBotSession } from '../../../features/bot-auth';
import { ApiError, chatWithAssistant, type AssistantChatResponse } from '../../../shared/api';
import { Mascot } from '../../../shared/ui/ContentKit';
import './student-assistant.css';

const topics = [
  {
    icon: 'tasks',
    title: 'Ближайшие задания',
    hint: 'Сроки и статусы работ',
    question: 'Что нужно сдать в ближайшие дни?',
  },
  {
    icon: 'schedule',
    title: 'Расписание на сегодня',
    hint: 'Время, корпус и аудитория',
    question: 'Какие у меня пары сегодня?',
  },
  {
    icon: 'exam',
    title: 'Ближайший экзамен',
    hint: 'Дата и материалы для подготовки',
    question: 'Когда ближайший экзамен?',
  },
] as const;

type Topic = (typeof topics)[number];

function Icon({ name }: { name: string }) {
  return <img alt="" src={`/design-system/assistant/${name}.svg`} />;
}

function Welcome({ firstName, onChoose }: { firstName?: string; onChoose: (topic: Topic) => void }) {
  return (
    <>
      <div className="ai-greeting">
        <Mascot size="l" artwork="assistant/owl" />
        <strong>Привет{firstName ? `, ${firstName}` : ''}!</strong>
        Спроси меня о расписании, заданиях, оценках или подготовке к экзаменам.
      </div>
      <section className="ai-topics">
        Что тебя интересует?
        {topics.map((topic) => (
          <button key={topic.icon} onClick={() => onChoose(topic)}>
            <span>
              <Icon name={topic.icon} />
            </span>
            <span>
              {topic.title}
              <small>{topic.hint}</small>
            </span>
            <b>→</b>
          </button>
        ))}
      </section>
    </>
  );
}

type Turn = {
  attachments?: Attachment[];
  question: string;
  sentAt: string;
  reply: 'waiting' | 'error' | 'summary' | SummaryReply | AssistantChatResponse;
};

type Props = {
  firstName?: string;
  home?: boolean;
  mobile: boolean;
  onClose: () => void;
};

function SummaryDownload({ markdown, mobile }: { markdown: string; mobile: boolean }) {
  const [notice, setNotice] = useState('');
  const [showSource, setShowSource] = useState(false);

  async function download() {
    setNotice('');
    const file = new File([markdown], 'Конспект.md', { type: 'text/markdown' });
    if (mobile && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file] });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }

    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    if (mobile) setNotice('Если скачивание не началось, скопируйте Markdown и сохраните его в файл Конспект.md.');
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
      setNotice('Markdown скопирован.');
    } catch {
      setShowSource(true);
      setNotice('Выделите и скопируйте текст из поля ниже.');
    }
  }

  return (
    <div className="ai-summary-actions">
      <button type="button" onClick={download}>{mobile ? 'Сохранить' : 'Скачать'} конспект (.md)</button>
      {mobile && <button type="button" onClick={copy}>Скопировать Markdown</button>}
      {notice && <p role="status">{notice}</p>}
      {showSource && <textarea readOnly aria-label="Исходный Markdown" rows={5} value={markdown} onFocus={event => event.target.select()} />}
    </div>
  );
}

export function StudentAssistant({ firstName, home, mobile, onClose }: Props) {
  const { sessionToken, invalidateSession } = useBotSession();
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const latest = turns.at(-1);
  const study = useStudySummary(sessionToken, invalidateSession);
  const picker = useRef<HTMLInputElement>(null);
  const waiting = latest?.reply === 'waiting' || latest?.reply === 'summary';
  const chat = useRef<HTMLDivElement>(null);
  const followReply = useRef(true);
  const [files, setFiles] = useState<File[]>([]);
  const attached = files.length > 0;
  const ready = (attached || !!draft.trim()) && !waiting;

  useEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    return () => panel.close();
  }, []);

  useLayoutEffect(() => {
    if (waiting && chat.current) {
      followReply.current = true;
      chat.current.scrollTop = chat.current.scrollHeight;
    } else if (latest && followReply.current) {
      chat.current?.lastElementChild?.scrollIntoView({ block: 'start' });
    }
  }, [latest, waiting]);

  function updateReply(turn: Turn, reply: Turn['reply']) {
    setTurns((history) => history.map((item) => item === turn ? { ...item, reply } : item));
  }

  useEffect(() => {
    if (!latest || latest.reply !== 'waiting') return;
    const turn = latest;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      controller.abort();
      updateReply(turn, 'error');
    }, 35000);

    async function search() {
      try {
        const response = await chatWithAssistant(sessionToken, turn.question, controller.signal);
        if (controller.signal.aborted) return;
        updateReply(turn, response);
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof ApiError && error.status === 401 && error.code === 'ERR_UNAUTHORIZED') {
          invalidateSession('Сессия истекла. Откройте UniFlow через бота ещё раз.');
          return;
        }
        updateReply(turn, 'error');
      } finally {
        window.clearTimeout(timeout);
      }
    }

    void search();
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [latest, sessionToken, invalidateSession]);

  function summarize() {
    if (waiting || !files.length) return;
    const turn: Turn = {
      question: 'Создай конспект',
      attachments: files.map(({ name, size }) => ({ name, size })),
      sentAt: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
      reply: 'summary',
    };
    setTurns((history) => [...history, turn]);
    void study.start(files, (reply) => {
      if (reply.markdown) setFiles([]);
      updateReply(turn, reply);
    });
  }

  function submit(message: string) {
    const query = message.trim();
    if (!query || waiting) return;
    const sentAt = new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    setTurns((history) => [...history, { question: query, sentAt, reply: 'waiting' }]);
    setDraft('');
  }

  return (
    <dialog
      ref={dialog}
      className={`student-ai ${mobile ? 'ai-mobile' : 'ai-desktop'}`}
      aria-label="ИИ-помощник"
      onCancel={onClose}
      onClick={(event) => {
        if (
          event.target === event.currentTarget &&
          event.clientX < event.currentTarget.getBoundingClientRect().left
        )
          onClose();
      }}
    >
      <header className={home && !latest && !draft ? 'ai-home-header' : undefined}>
        {!mobile && <Mascot size="s" />}ИИ-помощник
        <button aria-label="Закрыть" onClick={onClose}>
          <Icon name={mobile ? 'back' : 'close'} />
        </button>
      </header>
      <div
        ref={chat}
        className="ai-chat"
        aria-live="polite"
        onScroll={({ currentTarget }) => {
          followReply.current = currentTarget.scrollHeight - currentTarget.scrollTop - currentTarget.clientHeight < 32;
        }}
      >
        {!latest && !attached && <Welcome firstName={firstName} onChoose={(item) => submit(item.question)} />}
        {turns.map((turn, index) => (
          <div className="ai-turn" key={index}>
            <div className={turn.attachments ? 'ai-question ai-with-files' : 'ai-question'}>
              {turn.attachments && <AssistantAttachments files={turn.attachments} />}
              {turn.question}
              <time>
                {turn.sentAt}
                <Icon name="read" />
              </time>
            </div>
            {turn.reply === 'summary' ? (
              <section className="ai-answer">
                <p>{study.active?.message}</p>
                {study.active?.warning && <p>{study.active.warning}</p>}
                {study.active?.id && (
                  <button disabled={study.active.cancelling} onClick={study.cancel}>
                    {study.active.cancelling ? 'Отменяю…' : 'Отменить создание конспекта'}
                  </button>
                )}
              </section>
            ) : turn.reply === 'waiting' ? (
              <section className="ai-wait">
                <Mascot size="s" />
                <div>
                  <strong>Ищу информацию в UniFlow…</strong>
                  <p>Проверяю доступные учебные данные.</p>
                </div>
              </section>
            ) : (
              <section className="ai-answer">
                <strong>
                  <Mascot size="s" />
                  ИИ-помощник
                </strong>
                {turn.reply === 'error' ? (
                  <>
                    <strong>Не удалось получить ответ.</strong>
                    <p>Проверь подключение к интернету и попробуй ещё раз.</p>
                    {turn === latest && (
                      <button onClick={() => updateReply(turn, 'waiting')}>Повторить</button>
                    )}
                  </>
                ) : 'message' in turn.reply ? (
                  <div className="ai-summary">
                    {turn.reply.message && <p>{turn.reply.message}</p>}
                    <Markdown skipHtml components={{ img: () => null, a: ({ children }) => <>{children}</> }}>
                      {turn.reply.markdown || ''}
                    </Markdown>
                    {turn.reply.markdown && <SummaryDownload mobile={mobile} markdown={turn.reply.markdown} />}
                  </div>
                ) : (
                  <>
                    {turn.reply.answer && <p>{turn.reply.answer}</p>}
                    {turn.reply.status === 'no_results' && <p>Подходящие документы не найдены.</p>}
                    {turn.reply.status === 'degraded' && <p>Ответ сформирован без генерации; найденные материалы доступны ниже.</p>}
                    {turn.reply.sources.map((item) => (
                      <a className="ai-result" key={`source-${item.resource_id}`} href={item.url} target="_blank" rel="noopener noreferrer">
                        <strong>Источник: {item.title}</strong>
                        <span>{item.url}</span>
                      </a>
                    ))}
                    {turn.reply.results.map((item) => (
                      <a
                        className="ai-result"
                        key={item.resource_id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <strong>{item.title}</strong>
                        <span>{item.url}</span>
                      </a>
                    ))}
                  </>
                )}
              </section>
            )}
          </div>
        ))}
      </div>
      <footer>
        <input
          hidden
          multiple
          type="file"
          ref={picker}
          aria-label="Материалы для конспекта"
          onChange={({ currentTarget }) => {
            const selected = Array.from(currentTarget.files || []);
            setFiles((previous) => {
              const unique = new Map([...previous, ...selected].map((file) => [
                JSON.stringify([file.name, file.size, file.lastModified]), file,
              ]));
              return Array.from(unique.values());
            });
            currentTarget.value = '';
          }}
        />
        {attached && (
          <AssistantAttachments
            files={files}
            onRemove={(index) => setFiles((previous) => previous.filter((_, i) => i !== index))}
          />
        )}
        {attached && draft.trim() && <p className="ai-draft-notice">Вопрос сохранён в черновике. Отправьте его отдельно после создания конспекта.</p>}
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (attached) summarize();
            else submit(draft);
          }}
        >
          <button
            type="button"
            className="ai-attach"
            disabled={waiting}
            aria-label="Прикрепить файлы для конспекта"
            title="Прикрепить файлы для конспекта"
            onClick={() => picker.current?.click()}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
              <path d="m20 11-8.5 8.5a6 6 0 0 1-8.48-8.48l9-9a4 4 0 0 1 5.66 5.66l-9 9a2 2 0 0 1-2.83-2.83L14 5.7" />
            </svg>
          </button>
          {attached ? (
            <span className="ai-file-action">Создать конспект · {files.length}</span>
          ) : (
            <input
              aria-label="Вопрос"
              disabled={waiting}
              placeholder={waiting ? 'Ожидание ответа…' : 'Напишите вопрос'}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
            />
          )}
          <button disabled={!ready} aria-label={attached ? 'Создать конспект' : 'Отправить'}>
            <Icon name={ready ? 'send' : 'send-disabled'} />
          </button>
        </form>
        <small>ИИ может ошибаться. Проверяйте важные данные.</small>
      </footer>
    </dialog>
  );
}
