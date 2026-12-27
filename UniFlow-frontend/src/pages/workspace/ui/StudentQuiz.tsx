import { useEffect, useState } from 'react';
import { portalFinishQuiz, portalStartQuiz, type Quiz } from '../../../shared/api/academic.generated';
import { AutosaveStatus, QuestionNumber, TestAnswer, TestTimer } from '../../../shared/ui';
import { dateTime, type Api } from '../model/learning';
import { useQuizDraft, type Answer } from '../model/quizDraft';
import { StudentDialog } from './StudentDialog';

type QuizProps = { api: Api; quiz: Quiz; groupId: number };
type Attempt = Quiz['attempts'][number];

function describe(answer: Answer, choices: string[]) {
  if (answer === null) return 'Нет ответа';
  if (Array.isArray(answer)) return answer.map(index => choices[index]).join(', ');
  return typeof answer === 'number' ? choices[answer] : answer;
}

function Result({ quiz, canStart, repeat }: { quiz: Quiz; canStart: boolean; repeat: () => void }) {
  const [history, showHistory] = useState(false);
  const [review, showReview] = useState<Attempt>();
  const latest = quiz.attempts[0];
  const best = Math.max(...quiz.attempts.map(row => row.score ?? 0));
  if (review?.review) return <section className="quiz-result">
    <h2>Разбор теста</h2>
    {review.review.map((question, index) => <section key={index} className="quiz-card__before">
      <h3>{index + 1}. {question.prompt}</h3>
      <strong>{question.passed ? 'Верно' : 'Ошибка'}</strong>
      <p>Ваш ответ · {describe(question.answer, question.choices)}</p>
      {!question.passed && <p>Правильный ответ · {describe(question.correct, question.choices)}</p>}
    </section>)}
    <button type="button" className="quiz-secondary" onClick={() => showReview(undefined)}>Назад к результатам</button>
  </section>;
  return <section className="quiz-result">
    <h2>{history ? 'История попыток' : 'Результат теста'}</h2>
    <strong>{quiz.title}</strong>
    {!history && <div>Получено баллов <b>{latest.score} из {quiz.total}</b></div>}
    <div>Лучшая попытка <b>{best} из {quiz.total}</b></div>
    {!quiz.training && quiz.attempts.length >= (quiz.maxAttempts ?? 1) && <p>Попытки исчерпаны</p>}
    {quiz.training && <p>Тренировка не влияет на оценку.</p>}
    {quiz.passScore != null && <p>{best >= quiz.passScore ? 'Тест пройден' : 'Проходной балл пока не набран'}</p>}
    {history && quiz.attempts.map((row, i) => <section key={row.id ?? i} className="quiz-card__before">
      <h3>Попытка {quiz.attempts.length - i}</h3>
      <p>{row.gradedAt && dateTime(row.gradedAt)} · {row.score} из {quiz.total}</p>
      {row.review && <button type="button" className="quiz-secondary" onClick={() => showReview(row)}>Разбор ответов</button>}
    </section>)}
    {!history && latest.review && <button type="button" className="quiz-secondary" onClick={() => showReview(latest)}>Разбор ответов</button>}
    <button type="button" className="quiz-secondary" onClick={() => showHistory(!history)}>{history ? 'К результату' : 'История попыток'}</button>
    {canStart && <button type="button" className="quiz-primary" onClick={repeat}>Попробовать ещё раз</button>}
  </section>;
}

function QuizInfo({ quiz, upcoming = false }: { quiz: Quiz; upcoming?: boolean }) {
  const plural = new Intl.PluralRules('ru').select(quiz.total);
  const remaining = Math.max(0, (quiz.maxAttempts ?? 1) - quiz.attempts.filter(attempt => attempt.score !== null).length);
  return <section className="quiz-info">
    <header className="quiz-card__heading">
      <img className="quiz-card__art" src="/design-system/artwork-exam.svg" alt="" />
      <div><h2>{quiz.title}</h2><p>{quiz.subject}</p></div>
    </header>
    <div className="quiz-card__facts">
      <div><span>Вопросов</span><strong>{quiz.total}</strong></div>
      <div><span>Время на попытку</span><strong>{quiz.minutes ? quiz.minutes + ' минут' : 'Без таймера'}</strong></div>
      <div><span>Попытки</span><strong>{quiz.training ? 'Без ограничения' : remaining + ' из ' + (quiz.maxAttempts ?? 1)}</strong></div>
      {!quiz.training && <>
        <div><span>Проходной результат</span><strong>{quiz.passScore == null ? 'Не задан' : Math.round(100 * quiz.passScore / quiz.total) + '%'}</strong></div>
        <div><span>Максимум</span><strong>{quiz.total} {plural === 'one' ? 'балл' : plural === 'few' ? 'балла' : 'баллов'}</strong></div>
      </>}
      <div><span>В оценку</span><strong>{quiz.training ? 'Не учитывается' : 'Лучшая попытка'}</strong></div>
      {quiz.opensAt && upcoming && <div><span>Открытие</span><strong>{dateTime(quiz.opensAt)}</strong></div>}
      {quiz.dueAt && <div><span>Сдать до</span><strong>{dateTime(quiz.dueAt)}</strong></div>}
    </div>
  </section>;
}

function ActiveQuiz({ api, quiz, groupId, seconds, resumed }: QuizProps & { seconds: number; resumed: boolean }) {
  const draft = useQuizDraft(api, quiz, groupId, seconds);
  const [modal, show] = useState<'resume' | 'finish' | 'map' | null>(resumed ? 'resume' : null);
  const { answers, index, move, choose, pending, status } = draft;
  const question = quiz.questions[index];
  const selected = answers[index];
  const skipped = answers.findIndex(answer => answer === null);
  const count = answers.filter(answer => answer !== null).length;
  const last = index === quiz.total - 1;
  const kind = question?.kind ?? 'single';
  const hints = { single: 'Выберите один ответ', multiple: 'Выберите все верные ответы', text: 'Введите ответ', number: 'Введите число' };
  const time = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  function jump(next: number) {
    show(null);
    move(next);
  }
  async function submit() {
    if (pending || answers.some(value => value === null)) return;
    await api.run(async () => {
      await portalFinishQuiz({ groupId, body: {
        quizId: quiz.id, attemptId: quiz.attempts[0].id, answers: answers.filter(answer => answer !== null),
      } }, api.token);
      draft.clearDraft();
    });
  }
  if (seconds <= 0) return <section className="quiz-expired">
    <strong>Время вышло</strong>
    <p>Попытка завершена. Учтены только ответы, которые сервер принял до окончания времени.</p>
    {!!pending && <p>Не отправлено ответов: {pending}. Они не повлияют на результат.</p>}
    <button className="quiz-primary" type="button" onClick={() => { draft.clearDraft(); api.retry(); }}>Посмотреть результат</button>
  </section>;
  if (!question) return <p role="alert">Вопросы недоступны. <button onClick={api.retry}>Обновить</button></p>;
  if (modal === 'resume') return <div className="quiz-conditions">
    <QuizInfo quiz={quiz} />
    <section className="quiz-card__before">
      <h3>У вас есть незавершённая попытка</h3>
      <p>Остановились на вопросе {index + 1} из {quiz.total}. {quiz.minutes ? 'Осталось ' + time : 'Без таймера'}</p>
      <p>Продолжайте с последнего места.</p>
      <button type="button" className="quiz-primary" onClick={() => show(null)}>Продолжить тест</button>
    </section>
  </div>;
  const numbers = quiz.questions.map((_, i) => <QuestionNumber key={i} number={i + 1} onClick={() => jump(i)}
    state={i === index ? 'current' : answers[i] !== null ? 'answered' : i < index ? 'skipped' : 'unanswered'} />);
  return <div className="quiz-run">
    <div className="quiz-run__bar">
      <strong>Вопрос {index + 1} из {quiz.total}</strong>
      {quiz.minutes > 0 && <TestTimer time={time} urgency={seconds <= 60 ? 'one-minute' : seconds <= 300 ? 'five-minutes' : 'normal'} />}
      <button type="button" className="quiz-secondary" onClick={() => show('map')}>Все вопросы</button>
    </div>
    <section className="quiz-question">
      <div className="quiz-tip"><span>{hints[kind]}</span><small>1 балл</small></div>
      <h2>{question.prompt}</h2>
      {kind === 'number' || kind === 'text' ? <input aria-label={hints[kind]} maxLength={500}
        inputMode={kind === 'number' ? 'decimal' : 'text'} placeholder={hints[kind]}
        value={typeof selected === 'string' ? selected : ''} disabled={api.busy}
        onChange={event => choose(event.target.value || null)} />
        : question.choices.map((label, i) => {
          const values = Array.isArray(selected) ? selected : [];
          const checked = kind === 'multiple' ? values.includes(i) : selected === i;
          return <TestAnswer key={i} type={kind} label={label} selected={checked} disabled={api.busy} onSelect={() => {
            if (kind === 'single') return choose(i);
            const next = checked ? values.filter(value => value !== i) : [...values, i];
            choose(next.length ? next : null);
          }} />;
        })}
      <AutosaveStatus state={status}>{status === 'offline' ? (draft.durable ? 'Нет сети. Ответы сохранены на устройстве' : 'Нет сети. Не закрывайте страницу') :
        status === 'saved' ? 'Все ответы сохранены' : undefined}</AutosaveStatus>
      {status === 'error' && <button type="button" className="quiz-secondary" onClick={draft.retry}>Повторить</button>}
      {quiz.minutes > 0 && seconds <= 300 && <p role="status">{seconds <= 60 ? 'Осталась минута или меньше' : 'Осталось не более 5 минут'}</p>}
      <div className="quiz-run__actions">
        {index > 0 && <button type="button" className="quiz-secondary" onClick={() => jump(index - 1)}>Назад</button>}
        <button type="button" className="quiz-primary" onClick={() => last ? show('finish') : jump(index + 1)}>
          {last ? 'Завершить тест' : selected === null ? 'Пропустить' : 'Далее'}
        </button>
      </div>
    </section>
    <aside className="quiz-run__navigator">
      <h3>Вопросы</h3>
      <div className="quiz-run__numbers">{numbers}</div>
      <p>Выберите номер, чтобы перейти к вопросу</p>
      <button type="button" className="quiz-secondary" onClick={() => show('map')}>Все вопросы</button>
      <button type="button" className="quiz-run__finish" onClick={() => show('finish')}>Завершить досрочно</button>
    </aside>
    {modal && <StudentDialog name="quiz-modal" label="Тест" close={() => show(null)}>
      {modal === 'map' && <>
        <h3>Все вопросы</h3>
        <div className="quiz-map">{numbers}</div>
        <button type="button" className="quiz-primary" onClick={() => show('finish')}>Завершить досрочно</button>
        <button type="button" className="quiz-secondary" onClick={() => show(null)}>Вернуться к тесту</button>
      </>}
      {modal === 'finish' && <>
        <h3>Завершить тест?</h3>
        <p>Ответов {count} из {quiz.total}. После отправки изменить ответы нельзя.</p>
        {skipped !== -1 && <button type="button" className="quiz-secondary" onClick={() => jump(skipped)}>К вопросу {skipped + 1}</button>}
        {!!pending && <p>Не отправлено ответов: {pending}. Дождитесь сохранения или вернитесь к вопросам.</p>}
        {api.error && <p role="alert">{api.error}</p>}
        <button type="button" className="quiz-primary" disabled={api.busy || skipped !== -1 || !!pending} onClick={submit}>Отправить ответы</button>
        <button type="button" className="quiz-secondary" disabled={api.busy} onClick={() => show(null)}>Вернуться к тесту</button>
      </>}
    </StudentDialog>}
  </div>;
}

export function StudentQuiz({ api, quiz, groupId, started, onStart }: QuizProps & {
  started: boolean; onStart: () => void;
}) {
  const [startedAt] = useState(() => performance.now());
  const [elapsed, tick] = useState(0);
  const [confirm, setConfirm] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const attempt = quiz.attempts[0];
  const now = Date.parse(quiz.serverTime) + elapsed;
  const upcoming = !!quiz.opensAt && Date.parse(quiz.opensAt) > now;
  const closed = !!quiz.dueAt && Date.parse(quiz.dueAt) <= now;
  const remaining = Math.max(0, (quiz.maxAttempts ?? 1) - quiz.attempts.length);
  const canStart = !closed && !upcoming && (quiz.training || remaining > 0);
  useEffect(() => {
    const interval = setInterval(() => tick(performance.now() - startedAt), 500);
    return () => clearInterval(interval);
  }, [startedAt]);
  const active = attempt?.score === null;
  return <article className={'quiz-card' + (active ? ' quiz-card--active' : '')}>
    {active ? <ActiveQuiz api={api} quiz={quiz} groupId={groupId} resumed={!started}
      seconds={Math.max(0, Math.ceil((Date.parse(attempt.deadline) - now) / 1000))} /> :
      attempt && !repeat ? <Result quiz={quiz} canStart={canStart} repeat={() => setRepeat(true)} /> :
      <div className="quiz-conditions">
        <QuizInfo quiz={quiz} upcoming={upcoming} />
        <section className="quiz-card__before">
          <h3>Перед началом</h3>
          {repeat && attempt && <>
            <p>Последняя попытка · {attempt.score} из {quiz.total}</p>
            <button type="button" className="quiz-secondary" onClick={() => setRepeat(false)}>Вернуться к результатам</button>
          </>}
          <p>{!quiz.training && quiz.minutes > 0 && 'Таймер идёт даже при выходе. '}{quiz.training ? 'Тренировочная попытка не влияет на оценку.' : 'Ответы сохраняются автоматически. К пропущенным вопросам можно вернуться до отправки.'}</p>
          <small>Во время теста ИИ-помощник недоступен.</small>
          <button type="button" className="quiz-primary" disabled={api.busy || !canStart} onClick={() => setConfirm(true)}>
            {upcoming ? 'Ещё не открыт' : closed ? 'Срок истёк' : quiz.training ? 'Начать тренировку' : 'Начать тест'}
          </button>
        </section>
        {confirm && <StudentDialog name="quiz-modal" label="Начать тест?" close={() => setConfirm(false)}>
          <h3>Начать тест?</h3>
          <p>{quiz.minutes ? 'Таймер идёт даже при выходе. Время на попытку — ' + quiz.minutes + ' минут.' : 'Без таймера.'}
            {quiz.dueAt && ' Сдать до ' + dateTime(quiz.dueAt)}</p>
          <button type="button" className="quiz-primary" disabled={api.busy || !canStart} onClick={() => {
            setConfirm(false);
            void api.run(async () => {
              await portalStartQuiz({ groupId, body: { quizId: quiz.id } }, api.token);
              setRepeat(false);
              onStart();
            });
          }}>Начать попытку</button>
          <button type="button" className="quiz-secondary" onClick={() => setConfirm(false)}>Отмена</button>
        </StudentDialog>}
      </div>}
  </article>;
}
