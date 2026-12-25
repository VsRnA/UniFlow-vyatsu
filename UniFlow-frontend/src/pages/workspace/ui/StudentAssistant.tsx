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

type Turn = {
  question: string;
  sentAt: string;
  reply: 'waiting' | 'error' | AssistantChatResponse;
};

type Props = {
  home?: boolean;
  mobile: boolean;
  onClose: () => void;
};

export function StudentAssistant({ home, mobile, onClose }: Props) {
  const { sessionToken, invalidateSession } = useBotSession();
  const dialog = useRef<HTMLDialogElement>(null);
  const [draft, setDraft] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const latest = turns.at(-1);
  const waiting = latest?.reply === 'waiting';
  const chat = useRef<HTMLDivElement>(null);
  const followReply = useRef(true);
  const ready = !!draft.trim() && !waiting;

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
        {!latest && <Welcome onChoose={(item) => submit(item.question)} />}
        {turns.map((turn, index) => (
          <div className="ai-turn" key={index}>
            <div className="ai-question">
              {turn.question}
              <time>
                {turn.sentAt}
                <Icon name="read" />
              </time>
            </div>
            {turn.reply === 'waiting' ? (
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
