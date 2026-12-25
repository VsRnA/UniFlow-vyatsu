import { useEffect, useRef, useState, type ReactNode } from 'react';
import { QuestionNumber, TestAnswer } from '../../../shared/ui';
import { TestScreen, example, questions, isCorrect, type Answer } from '../model/test';

const title = 'Нормализация БД';
const times = ['19:52', '19:18', '18:58', '18:42', '15:23', '12:46', '09:13', '07:20', '05:00', '00:48'];
const finish = 'Завершить тест';
const saved = 'Все ответы сохранены';
const statuses: Record<number, string> = {
  [TestScreen.ShortAnswer]: 'Сохраняем ответы…',
  [TestScreen.Offline]: 'Нет подключения к интернету. Ответы сохранены на устройстве',
  [TestScreen.Syncing]: 'Синхронизируем ответы…',
  [TestScreen.SaveError]: 'Не удалось сохранить ответы. Повторяем попытку',
};
function Card({ children, style = '' }: { children: ReactNode; style?: string }) {
  return <section className={'sa-card ' + style}>{children}</section>;
}
function Action({
  children,
  click,
  kind = 'primary',
}: {
  children: ReactNode;
  click: () => void;
  kind?: string;
}) {
  return (
    <button className={'test-action ' + kind} onClick={click}>
      {children}
    </button>
  );
}
function Facts({ rows }: { rows: Record<string, string | number> }) {
  return (
    <>
      {Object.entries(rows).map(([label, value]) => (
        <div key={label} className="test-line">
          <span>{label}</span>
          <b>{value}</b>
        </div>
      ))}
    </>
  );
}
function Conditions({ one, expired }: { one: boolean; expired: boolean }) {
  return (
    <Card>
      <div className="test-title">
        <img width="48" height="48" src="/design-system/artwork-exam.svg" alt="" />
        <div>
          <h2>{title}</h2>
          <small>Проектирование базы данных</small>
        </div>
      </div>
      <Facts
        rows={{
          Вопросов: 10,
          'Время на попытку': '20 минут',
          Попытки: one ? '1 из 2' : '2 из 2',
          'Проходной результат': '70%',
          Максимум: '10 баллов',
          'В оценку': 'Лучшая попытка',
          'Сдать до': expired ? '21 декабря, 18:00' : '28 декабря, 23:59',
        }}
      />
    </Card>
  );
}
function Confirmation({
  heading,
  message,
  accept,
  cancel,
  yes,
  no,
}: {
  heading: string;
  message: string;
  accept: string;
  cancel: string;
  yes: () => void;
  no: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.focus();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={heading}
      onCancel={(e) => {
        e.preventDefault();
        no();
      }}
    >
      <Card>
        <h2>{heading}</h2>
        <p>{message}</p>
        <Action click={yes}>{accept}</Action>
        <Action kind="secondary" click={no}>
          {cancel}
        </Action>
      </Card>
    </dialog>
  );
}
function Review({ answers }: { answers: Answer[] }) {
  const order = questions
    .map((_, i) => i)
    .sort((a, b) => Number(isCorrect(answers[a], a)) - Number(isCorrect(answers[b], b)));
  return (
    <Card>
      <h2>{title}</h2>
      {order.map((i) => {
        const q = questions[i],
          correct = isCorrect(answers[i], i);
        const label = (value: Answer) =>
          typeof value === 'string' ? value : value.map((n) => q.options?.[n]).join(', ');
        return (
          <div key={i} className="test-entry">
            <div className="test-line">
              <b>Вопрос {i + 1}</b>
              <strong className={correct ? 'pass' : 'warn'}>{Number(correct)} из 1</strong>
            </div>
            <h3>{q.prompt}</h3>
            <small>Ваш ответ</small>
            <b className={correct ? 'good' : 'bad'}>{label(answers[i]) || 'Без ответа'}</b>
            <small>Правильный ответ</small>
            <b className="good">{label(q.correct)}</b>
            {i === 5 && <p>Внешний ключ может повторяться. Первичный ключ уникален для каждой строки.</p>}
            {i === 9 && <p>Для полного балла нужно выбрать оба свойства.</p>}
          </div>
        );
      })}
    </Card>
  );
}
type Props = {
  initial: TestScreen;
  deadline: number | null;
  setDeadline: (time: number | null) => void;
  close: () => void;
};
const storageKey = 'uniflow.demo.test';
type Draft = { answers: Answer[]; index: number; second: boolean; history: Answer[][]; deadline: number };
function readDraft(deadline: number | null): Draft | null {
  if (!deadline) return null;
  try {
    const draft = JSON.parse(sessionStorage.getItem(storageKey) || 'null');
    return draft?.deadline === deadline ? draft : null;
  } catch {
    return null;
  }
}
function previewAnswers(initial: TestScreen, index: number) {
  return example.map((answer, i) => {
    if (initial === TestScreen.Empty) return [];
    if ([TestScreen.Overview, TestScreen.Incomplete, TestScreen.AutoResult].includes(initial) && i === 3)
      return [];
    if (
      (initial <= TestScreen.Final ||
        [
          TestScreen.Exit,
          TestScreen.Resume,
          TestScreen.Offline,
          TestScreen.Syncing,
          TestScreen.SaveError,
          TestScreen.Untimed,
        ].includes(initial)) &&
      i > index
    )
      return [];
    return answer;
  });
}
function formatTime(seconds: number) {
  return [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, '0')).join(':');
}
export function StudentTest({ initial, deadline, setDeadline, close }: Props) {
  const [screen, show] = useState(initial);
  const [draft] = useState(() => readDraft(deadline));
  const [index, setIndex] = useState<number>(
    draft?.index ??
      (initial === TestScreen.Untimed
        ? 2
        : initial >= TestScreen.Exit && initial <= TestScreen.SaveError
          ? 3
          : Math.max(0, Math.min(initial - TestScreen.First, 9))),
  );
  const [answers, setAnswers] = useState<Answer[]>(
    () => draft?.answers ?? (deadline ? questions.map(() => []) : previewAnswers(initial, index)),
  );
  const [second, setSecond] = useState<boolean>(
    draft?.second ?? [TestScreen.ReviewedResult, TestScreen.Exhausted, TestScreen.Retry].includes(initial),
  );
  const [now, setNow] = useState(Date.now);
  const [retry, setRetry] = useState(0);
  const [status, setStatus] = useState(statuses[initial] ?? saved);
  const [history, setHistory] = useState<Answer[][]>(draft?.history ?? []);
  const [view, setView] = useState(0);
  const overview = screen === TestScreen.Overview;
  const active =
    (screen >= TestScreen.Empty && screen <= TestScreen.Confirm) ||
    [
      TestScreen.Exit,
      TestScreen.Offline,
      TestScreen.Syncing,
      TestScreen.SaveError,
      TestScreen.Untimed,
    ].includes(screen);
  const historyPage = screen === TestScreen.History || screen === TestScreen.FirstHistory;
  const result = [
    TestScreen.Result,
    TestScreen.ReviewedResult,
    TestScreen.AutoResult,
    TestScreen.Exhausted,
  ].includes(screen);
  const review = screen === TestScreen.Review;
  const start = screen === TestScreen.Start || screen === TestScreen.Retry;
  const time = deadline
    ? formatTime(Math.max(0, Math.ceil((deadline - now) / 1000)))
    : initial === TestScreen.Untimed
      ? 'Без таймера'
      : times[index];
  const missing = answers.findIndex((a) => !a.length);
  const count = answers.filter((a) => a.length).length;
  const current = questions[index];
  const answer = answers[index];
  const multiple = current.correct instanceof Array && current.correct.length > 1;
  const submitted = history[view] ?? answers;
  const score = screen === TestScreen.Exhausted ? 6 : submitted.filter(isCorrect).length;
  const skipped = submitted.filter((a) => !a.length).length;
  const last =
    second || screen === TestScreen.ReviewedResult || screen === TestScreen.Exhausted || history.length === 2;
  const heading = active
    ? title
    : result
      ? 'Результат теста'
      : historyPage
        ? 'История попыток'
        : review
          ? 'Разбор ответов'
          : 'Тест';
  function submit(auto = false) {
    setHistory([...history, answers]);
    setView(history.length);
    setDeadline(null);
    if (auto) {
      show(status === statuses[TestScreen.Offline] ? TestScreen.Unsent : TestScreen.Timeout);
      return;
    }
    show(second ? TestScreen.ReviewedResult : TestScreen.Result);
  }
  useEffect(() => {
    if (!deadline) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [deadline]);
  useEffect(() => {
    if (deadline && now >= deadline) submit(true);
  }, [now, deadline]);
  useEffect(() => {
    if (!deadline) return;
    try {
      sessionStorage.setItem(storageKey, JSON.stringify({ answers, index, second, history, deadline }));
    } catch {
      setStatus(statuses[TestScreen.SaveError]);
    }
  }, [answers, index, deadline, second, history, retry]);
  useEffect(() => {
    const offline = () => setStatus(statuses[TestScreen.Offline]),
      online = () => setStatus(statuses[TestScreen.Syncing]);
    window.addEventListener('offline', offline);
    window.addEventListener('online', online);
    return () => {
      window.removeEventListener('offline', offline);
      window.removeEventListener('online', online);
    };
  }, []);
  useEffect(() => {
    if (status !== statuses[TestScreen.ShortAnswer] && status !== statuses[TestScreen.Syncing]) return;
    if (!deadline && screen === initial && statuses[initial] === status) return;
    const timer = setTimeout(() => setStatus(saved), 700);
    return () => clearTimeout(timer);
  }, [status, deadline, screen, initial]);
  function jump(i: number) {
    setIndex(i);
    show(TestScreen.First + i);
  }
  function change(value: Answer) {
    setAnswers(answers.map((a, i) => (i === index ? value : a)));
    setStatus(navigator.onLine ? statuses[TestScreen.ShortAnswer] : statuses[TestScreen.Offline]);
  }
  function select(n: number) {
    if (!multiple || typeof answer === 'string') return change([n]);
    change(answer.includes(n) ? answer.filter((x) => x !== n) : [...answer, n]);
  }
  function begin() {
    setSecond(screen === TestScreen.Retry);
    setAnswers(questions.map(() => []));
    setNow(Date.now());
    setDeadline(Date.now() + 1200000);
    setStatus(navigator.onLine ? saved : statuses[TestScreen.Offline]);
    jump(0);
  }
  const confirm = () => show(missing < 0 ? TestScreen.Confirm : TestScreen.Incomplete);
  const back = () => {
    if (overview) jump(index);
    else if (active) show(TestScreen.Exit);
    else if (review) show(TestScreen.ReviewedResult);
    else if (historyPage) show(screen === TestScreen.History ? TestScreen.ReviewedResult : TestScreen.Result);
    else close();
  };
  const all = () => show(TestScreen.Overview);
  const numbers = (
    <div className="test-grid">
      {questions.map((_, i) => (
        <QuestionNumber
          key={i}
          number={i + 1}
          state={
            !overview && index === i
              ? 'current'
              : answers[i].length
                ? 'answered'
                : i < index || overview
                  ? 'skipped'
                  : 'unanswered'
          }
          onClick={() => jump(i)}
        />
      ))}
    </div>
  );
  const toTasks = (
    <Action kind="plain" click={close}>
      К заданиям
    </Action>
  );
  function renderContent() {
    if (overview)
      return (
        <>
          <Card>
            <h2>Вопросы</h2>
            {numbers}
            <small>{missing < 0 ? 'Все ответы сохранены' : 'Без ответа — вопрос ' + (missing + 1)}</small>
            <Action click={() => jump(missing < 0 ? index : missing)}>
              {missing < 0 ? 'Вернуться к вопросам' : 'К вопросу ' + (missing + 1)}
            </Action>
            <Action kind="secondary" click={confirm}>
              {finish}
            </Action>
          </Card>
          <Card style="test-side">
            <h2>{count} из 10 ответов</h2>
            <p>
              {missing < 0
                ? 'Все ответы сохранены'
                : 'Вопрос ' +
                  (missing + 1) +
                  ' пропущен. За него вы получите 0 баллов, если завершите тест сейчас.'}
            </p>
          </Card>
        </>
      );
    if (active)
      return (
        <>
          <div className="sa-stack">
            {time && time <= '05:00' && (
              <div className={time < '01:00' ? 'test-alert danger' : 'test-alert warn'}>
                {time < '01:00'
                  ? 'Осталось меньше минуты. Ответы отправятся автоматически.'
                  : 'Осталось 5 минут. Проверьте пропущенные вопросы.'}
              </div>
            )}
            <Card>
              <div className="test-line">
                <span>
                  {!current.options
                    ? 'Введите короткий ответ'
                    : multiple
                      ? 'Выберите все верные ответы'
                      : 'Выберите один ответ'}
                </span>
                <strong>1 балл</strong>
              </div>
              <h2 className={index === 4 ? 'test-long-prompt' : undefined}>{current.prompt}</h2>
              {current.options ? (
                current.options.map((label, i) => (
                  <TestAnswer
                    key={label}
                    label={label}
                    type={multiple ? 'multiple' : 'single'}
                    selected={Array.isArray(answer) && answer.includes(i)}
                    onSelect={() => select(i)}
                  />
                ))
              ) : (
                <>
                  <input
                    aria-label="Короткий ответ"
                    value={typeof answer === 'string' ? answer : ''}
                    onChange={(e) => change(e.target.value)}
                  />
                  <small>Регистр и лишние пробелы не учитываются</small>
                </>
              )}
              <small
                role="status"
                className={
                  status === saved
                    ? ''
                    : status === statuses[TestScreen.Syncing]
                      ? 'saving syncing'
                      : status === statuses[TestScreen.Offline]
                        ? 'amber'
                        : status === statuses[TestScreen.SaveError]
                          ? 'bad'
                          : 'saving'
                }
              >
                {status}
              </small>
              {status === statuses[TestScreen.Offline] && (
                <small>Подключитесь к сети до конца теста, чтобы отправить ответы.</small>
              )}
              {status === statuses[TestScreen.SaveError] && (
                <Action
                  kind="secondary"
                  click={() => {
                    setRetry(retry + 1);
                    change(answer);
                  }}
                >
                  Повторить
                </Action>
              )}
              <div className="test-buttons">
                {index > 0 && (
                  <Action kind="secondary" click={() => jump(index - 1)}>
                    Назад
                  </Action>
                )}
                <Action
                  kind={answer.length || index === 9 ? 'primary' : 'secondary'}
                  click={index === 9 ? confirm : () => jump(index + 1)}
                >
                  {index === 9 ? finish : answer.length ? 'Далее' : 'Пропустить'}
                </Action>
              </div>
            </Card>
          </div>
          <Card style="test-side">
            <h2>Вопросы</h2>
            {numbers}
            <small>Выберите номер, чтобы перейти к вопросу</small>
            <Action kind="secondary" click={all}>
              Все вопросы
            </Action>
            {index < 9 && (
              <Action kind="plain" click={confirm}>
                Завершить досрочно
              </Action>
            )}
          </Card>
        </>
      );
    if (review)
      return (
        <>
          <Review answers={submitted} />
          <Card>
            <h2>{score} из 10 баллов</h2>
            <p>
              {score === 8
                ? 'Сначала показаны два вопроса с ошибками.'
                : score === 10
                  ? 'Все ответы верны.'
                  : 'Сначала показаны вопросы с ошибками.'}
            </p>
            <Action kind="secondary" click={back}>
              К результату
            </Action>
          </Card>
        </>
      );
    if (historyPage)
      return (
        <>
          <Card>
            <h2>{title}</h2>
            {(screen === TestScreen.FirstHistory ? [1] : [2, 1]).map((n) => {
              const points = history[n - 1]?.filter(isCorrect).length ?? 8;
              return (
                <div className="test-entry" key={n}>
                  <div className="test-line">
                    <h3>Попытка {n}</h3>
                    <strong className="pass">
                      {points} из 10 · {points * 10}%
                    </strong>
                  </div>
                  <small>{n === 2 ? '26 декабря, 14:20' : '25 декабря, 11:35'} · 19 мин 12 с</small>
                  <Action
                    kind="secondary"
                    click={() => {
                      setView(n - 1);
                      show(n === 2 ? TestScreen.ReviewedResult : TestScreen.Result);
                    }}
                  >
                    Посмотреть результат
                  </Action>
                </div>
              );
            })}
          </Card>
          <Card>
            <h2>Итоговая оценка</h2>
            <p>
              {history.length ? Math.max(...history.map((a) => a.filter(isCorrect).length)) : 8} из 10 баллов.{' '}
              {screen === TestScreen.FirstHistory ? 'Осталась одна попытка.' : 'Учтена лучшая попытка.'}
            </p>
          </Card>
        </>
      );
    if (result)
      return (
        <>
          <Card style="test-result">
            <div className="test-line">
              <h2>{title}</h2>
              <strong className={score >= 7 ? 'pass' : 'warn'}>
                {score >= 7 ? 'Пройден' : 'Не пройден'}
              </strong>
            </div>
            <h1>
              {score} из 10 баллов · {score * 10}%
            </h1>
            <Facts
              rows={{
                'Проходной результат': '70%',
                Верно: score,
                Ошибок: 10 - score - skipped,
                'Без ответа': skipped,
                Попытка: (history.length ? view + 1 : last ? 2 : 1) + ' из 2',
              }}
            />
          </Card>
          <Card>
            <h2>{last ? 'Попытки исчерпаны' : 'Осталась 1 попытка'}</h2>
            <p>
              В «Оценки» войдёт лучший результат. Разбор{' '}
              {screen === TestScreen.ReviewedResult
                ? 'доступен после закрытия теста.'
                : 'откроется 28 декабря в 23:59.'}
            </p>
            {!last && <Action click={() => show(TestScreen.Retry)}>Пройти ещё раз</Action>}
            {screen === TestScreen.ReviewedResult && (
              <Action click={() => show(TestScreen.Review)}>Разобрать ответы</Action>
            )}
            <Action kind="secondary" click={() => show(last ? TestScreen.History : TestScreen.FirstHistory)}>
              История попыток
            </Action>
            {toTasks}
          </Card>
        </>
      );
    if (screen === TestScreen.Timeout || screen === TestScreen.Unsent)
      return (
        <>
          <Card>
            <h2>Время вышло</h2>
            <p>Тест завершён автоматически. Все ответы, сохранённые на сервере, учтены.</p>
            {screen === TestScreen.Unsent && (
              <p className="unsent">Ответ на вопрос 4 остался на устройстве и не вошёл в результат.</p>
            )}
          </Card>
          <Card>
            <Action click={() => show(second ? TestScreen.ReviewedResult : TestScreen.AutoResult)}>
              Посмотреть результат
            </Action>
          </Card>
        </>
      );
    return (
      <>
        <Conditions
          one={screen === TestScreen.Resume || screen === TestScreen.Retry}
          expired={screen === TestScreen.Expired}
        />
        <Card>
          {screen === TestScreen.Resume ? (
            <>
              <h2>У вас есть незавершённая попытка</h2>
              <p>
                Осталось {time} · Вопрос {index + 1} из 10
                <br />
                Продолжение не расходует новую попытку.
              </p>
              <Action click={() => jump(index)}>Продолжить тест</Action>
            </>
          ) : screen === TestScreen.Locked || screen === TestScreen.Expired ? (
            <>
              <h2>{screen === TestScreen.Locked ? 'Тест ещё не открыт' : 'Срок сдачи истёк'}</h2>
              <p>
                {screen === TestScreen.Locked
                  ? 'Начать можно 26 декабря с 09:00.'
                  : 'Тест закрылся 21 декабря в 18:00. Вы не начали ни одной попытки.'}
              </p>
              <Action kind="secondary" click={close}>
                К заданиям
              </Action>
            </>
          ) : (
            <>
              <h2>Перед началом</h2>
              <p>
                Таймер идёт даже при выходе. Ответы сохраняются автоматически. К пропущенным вопросам можно
                вернуться до отправки.
              </p>
              <small>Во время теста ИИ-помощник недоступен.</small>
              <Action click={() => show(TestScreen.Start)}>
                {screen === TestScreen.Retry ? 'Начать вторую попытку' : 'Начать тест'}
              </Action>
            </>
          )}
        </Card>
      </>
    );
  }
  return (
    <div className={'sa test-ui' + (active ? ' active-test' : '')}>
      <header>
        <button aria-label="Назад" onClick={back}>
          <img src="/design-system/test/back.svg" alt="" />
        </button>
        {heading}
      </header>
      {active && (
        <div className={'test-progress' + (overview ? ' overview' : '')}>
          <b>Вопрос {index + 1} из 10</b>
          {!overview && <button onClick={all}>Все вопросы</button>}
          {time && <h3 className={time < '01:00' ? 'bad' : time <= '05:00' ? 'amber' : ''}>{time}</h3>}
        </div>
      )}
      <div className="sa-scroll" key={screen}>
        <div className="sa-columns sa-ordinary">{renderContent()}</div>
      </div>
      {start && (
        <Confirmation
          heading={screen === TestScreen.Retry ? 'Начать вторую попытку?' : 'Начать тест?'}
          message={
            screen === TestScreen.Retry
              ? 'Это последняя попытка. В оценку пойдёт лучший результат.'
              : 'Вы используете 1 из 2 попыток. Отсчёт 20 минут начнётся сразу после подтверждения.'
          }
          accept="Начать попытку"
          cancel="Отмена"
          yes={begin}
          no={() => show(screen === TestScreen.Retry ? TestScreen.Result : TestScreen.Conditions)}
        />
      )}
      {screen === TestScreen.Exit && (
        <Confirmation
          heading="Выйти из теста?"
          message="Сохранённые ответы останутся доступны. Таймер продолжит отсчёт даже после выхода из приложения."
          accept="Продолжить тест"
          cancel="Выйти"
          yes={() => jump(index)}
          no={() => show(TestScreen.Resume)}
        />
      )}
      {(screen === TestScreen.Incomplete || screen === TestScreen.Confirm) && (
        <Confirmation
          heading="Завершить тест?"
          message={
            (missing < 0
              ? 'Вы ответили на все 10 вопросов.'
              : 'Вы ответили на ' +
                count +
                ' из 10 вопросов. Вопрос ' +
                (missing + 1) +
                ' остался без ответа.') + ' После отправки изменить ответы будет нельзя.'
          }
          accept={finish}
          cancel="Вернуться к вопросам"
          yes={() => submit()}
          no={() => (screen === TestScreen.Incomplete ? all() : jump(index))}
        />
      )}
    </div>
  );
}
