import { useEffect, useRef, useState } from 'react';
import { useBotSession } from '../../../features/bot-auth';
import { ApiError, chatWithAssistant, type AssistantChatResponse, type AssistantResult } from '../../../shared/api';
import { Mascot } from '../../../shared/ui/ContentKit';
import './student-assistant.css';

const topics = [
  {
    icon: 'tasks',
    title: 'Ближайшие задания',
    hint: 'Сроки и статусы работ',
    question: 'Что нужно сдать до 27 декабря?',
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

function Welcome({ onChoose }: { onChoose: (topic: Topic) => void }) {
  return (
    <>
      <div className="ai-greeting">
        <Mascot size="l" artwork="assistant/owl" />
        <strong>Привет, Анна!</strong>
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

type Props = {
  home?: boolean;
  mobile: boolean;
  onClose: () => void;
};

export function StudentAssistant({ home, mobile, onClose }: Props) {
  const { sessionToken, invalidateSession } = useBotSession();
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState('');
  const [question, setQuestion] = useState('');
  const [results, setResults] = useState<AssistantResult[]>([]);
  const [answer, setAnswer] = useState<AssistantChatResponse | null>(null);
  const [sentAt, setSentAt] = useState('');
  const chat = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<'start' | 'waiting' | 'error' | 'answer'>('start');
  const waiting = status === 'waiting';
  const ready = !!draft.trim() && !waiting;

  useEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    return () => panel.close();
  }, []);

  useEffect(() => {
    if (!waiting) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => {
      controller.abort();
      setStatus('error');
    }, 35000);

    async function search() {
      try {
        const response = await chatWithAssistant(sessionToken, question, controller.signal);
        if (controller.signal.aborted) return;
        setAnswer(response);
        setResults(response.results);
        setStatus('answer');
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof ApiError && error.status === 401 && error.code === 'ERR_UNAUTHORIZED') {
          invalidateSession('Сессия истекла. Откройте UniFlow через бота ещё раз.');
          return;
        }
        setStatus('error');
      } finally {
        window.clearTimeout(timeout);
      }
    }

    void search();
    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [waiting, question, sessionToken, invalidateSession]);

  function submit(message: string) {
    const query = message.trim();
    if (!query || waiting) return;
    chat.current?.scrollTo(0, 0);
    setQuestion(query);
    setSentAt(new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }));
    setDraft('');
    setStatus('waiting');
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
      <header className={home && status === 'start' && !draft ? 'ai-home-header' : undefined}>
        {!mobile && <Mascot size="s" />}ИИ-помощник
        <button aria-label="Закрыть" onClick={onClose}>
          <Icon name={mobile ? 'back' : 'close'} />
        </button>
      </header>
      <div ref={chat} className="ai-chat" aria-live="polite">
        {status === 'start' ? (
          <Welcome onChoose={(item) => submit(item.question)} />
        ) : (
          <>
            <div className="ai-question">
              {question}
              <time>
                {sentAt}
                <Icon name="read" />
              </time>
            </div>
            {waiting ? (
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
                {status === 'error' ? (
                  <>
                    <strong>Не удалось получить ответ.</strong>
                    <p>Проверь подключение к интернету и попробуй ещё раз.</p>
                    <button onClick={() => setStatus('waiting')}>Повторить</button>
                  </>
                ) : results.length === 0 ? (
                  <>
                    {answer?.answer && <p>{answer.answer}</p>}
                    {answer?.status === 'no_results' && <p>Подходящие документы не найдены.</p>}
                    {answer?.status === 'degraded' && <p>Ответ сформирован без генерации; найденные материалы доступны ниже.</p>}
                    {answer?.sources.map((item) => (
                      <a className="ai-result" key={`source-${item.resource_id}`} href={item.url} target="_blank" rel="noopener noreferrer">
                        <strong>Источник: {item.title}</strong>
                        <span>{item.url}</span>
                      </a>
                    ))}
                  </>
                ) : (
                  <>
                    {answer?.answer && <p>{answer.answer}</p>}
                    {answer?.status === 'degraded' && <p>Ответ сформирован без генерации; найденные материалы доступны ниже.</p>}
                    {answer?.sources.map((item) => (
                      <a className="ai-result" key={`source-${item.resource_id}`} href={item.url} target="_blank" rel="noopener noreferrer">
                        <strong>Источник: {item.title}</strong>
                        <span>{item.url}</span>
                      </a>
                    ))}
                    {results.map((item) => (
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
          </>
        )}
      </div>
      <footer>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit(draft);
          }}
        >
          <input
            aria-label="Вопрос"
            disabled={waiting}
            placeholder={waiting ? 'Ожидание ответа…' : 'Напишите вопрос'}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <button disabled={!ready} aria-label="Отправить">
            <Icon name={ready ? 'send' : 'send-disabled'} />
          </button>
        </form>
        <small>ИИ может ошибаться. Проверяйте важные данные.</small>
      </footer>
    </dialog>
  );
}
