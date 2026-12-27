/// <reference types="vite/client" />
import { useEffect, useState } from 'react';
import { getCurrentUser, getMyGroups, type CurrentUser, type GroupMembership } from '../../../entities/user';
import { portalGetAccount } from '../../../shared/api/academic.generated';
import { legacyLaunchError } from '../model/launchError';
import type { BotLaunch } from '../model/types';
import './bot-auth.css';

type BotAuthGateProps = {
  launch: BotLaunch;
  sessionToken?: string;
  status: 'checking' | 'relaunch' | 'claim' | 'ready' | 'error';
  error: string;
  busy: boolean;
  onClaim: (email: string, claimCode: string) => void;
  onContinue?: () => void;
};

const channels = { max: 'MAX', vk: 'VK', telegram: 'Telegram' };
const invalidCode = 'Код неверный или истёк. Проверьте код, полученный от ВятГУ.';

type LinkedProfile = {
  user: CurrentUser;
  group?: GroupMembership;
  studyYear?: number | null;
};

function useLinkedProfile(token: string) {
  const [profile, setProfile] = useState<LinkedProfile>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!token) return;
    let active = true;
    Promise.all([getCurrentUser(token), getMyGroups(token)])
      .then(async ([user, groups]) => {
        if (!active) return;
        const group = groups.find(item => item.id === user.selectedGroupId) ?? groups[0];
        setProfile({ user, group });
        if (group?.role === 'student' || group?.role === 'leader') {
          const { studyYear } = await portalGetAccount({ groupId: group.id }, token);
          if (active) setProfile({ user, group, studyYear });
        }
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => { active = false; };
  }, [token, attempt]);

  function refresh() {
    setFailed(false);
    setProfile(undefined);
    setAttempt(value => value + 1);
  }

  return { profile, failed, refresh };
}

export default function BotAuthGate({ launch, sessionToken = '', status, error, busy, onClaim, onContinue }: BotAuthGateProps) {
  const { profile, failed, refresh } = useLinkedProfile(status === 'ready' ? sessionToken : '');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [hint, setHint] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const missingGroup = (profile && !profile.group) || /нет активной группы|группа не найдена/i.test(error);
  const validCode = code.trim().length >= 8 || /^[0-9]{6}$/.test(code.trim());
  const invalid = !validCode || /код.*(недействителен|истёк)/i.test(error);
  const claimError = submitted && !busy && (invalid ? invalidCode : error);

  useEffect(() => {
    const viewport = window.visualViewport;
    function revealInput() {
      const field = document.activeElement;
      if (!(field instanceof HTMLInputElement) || !field.closest('.bot-entry')) return;
      const rect = field.getBoundingClientRect();
      const top = viewport?.offsetTop ?? 0;
      const height = viewport?.height ?? window.innerHeight;
      if (rect.bottom > top + height || rect.top < top) {
        field.scrollIntoView({ block: 'center' });
      }
    }
    viewport?.addEventListener('resize', revealInput);
    window.addEventListener('resize', revealInput);
    return () => {
      viewport?.removeEventListener('resize', revealInput);
      window.removeEventListener('resize', revealInput);
    };
  }, []);

  function retry() {
    setHint('');
    if (status === 'ready') refresh();
    else window.location.reload();
  }

  function follow(key: string) {
    const url = import.meta.env['VITE_' + key + '_URL'];
    if (url) window.location.assign(url);
    else setHint('Ссылка не настроена. Обратитесь в поддержку.');
  }

  function content() {
    if (status === 'checking') return <h1>Проверяем привязку аккаунта…</h1>;
    if (status === 'relaunch' && launch) {
      const app = launch.provider === 'max' ? window.WebApp : launch.provider === 'telegram' ? window.Telegram?.WebApp : undefined;
      return (
        <>
          <div role="alert">
            <h1>Откройте UniFlow заново</h1>
            <p>{error}</p>
            {error === legacyLaunchError && (
              <p>Полностью закройте мини-приложение и запустите его через {channels[launch.provider]}.</p>
            )}
            Действующий код можно использовать снова.
          </div>
          <div className="bot-actions">
            {app?.close && <button onClick={() => app.close?.()}>Закрыть мини-приложение</button>}
            <button onClick={() => follow('SUPPORT')}>Связаться с поддержкой</button>
          </div>
        </>
      );
    }
    if (missingGroup || status === 'error')
      return (
        <>
          <div>
            <h1>{missingGroup ? 'Группа ещё не найдена' : 'Не удалось войти'}</h1>
            {missingGroup
              ? 'ВятГУ ещё не передал данные вашей учебной группы. Попробуйте позже или обратитесь в поддержку.'
              : error}
          </div>
          <div className="bot-actions">
            <button onClick={retry}>Проверить ещё раз</button>
            <button onClick={() => follow('SUPPORT')}>Связаться с поддержкой</button>
          </div>
        </>
      );
    if (status === 'ready')
      return (
        <>
          <div>
            <h1>Аккаунт привязан</h1>Теперь вам доступны расписание, задания и другие учебные данные.
          </div>
          {profile && (
            <div className="bot-person">
              <span aria-hidden="true">{profile.user.firstName[0]}{profile.user.lastName[0]}</span>
              <div>
                <strong>{profile.user.firstName} {profile.user.lastName}</strong>
                <p>{[profile.group?.code, profile.studyYear && profile.studyYear + ' курс'].filter(Boolean).join(' · ')}</p>
              </div>
            </div>
          )}
          {failed && (
            <div className="bot-profile-error" role="alert">
              <p>Не удалось загрузить данные профиля.</p>
              <button onClick={retry}>Проверить ещё раз</button>
            </div>
          )}
          {!profile && !failed && <p className="bot-person" role="status">Загрузка профиля…</p>}
          <p>В следующий раз просто откройте UniFlow в подключённом мессенджере.</p>
          <button onClick={onContinue}>Перейти в UniFlow</button>
        </>
      );
    if (!launch)
      return (
        <>
          <div>
            <h1>Вход в аккаунт</h1>Откройте UniFlow через бота в удобном мессенджере.
          </div>
          <div className="bot-channels">
            {Object.entries(channels).map(([id, name]) => (
              <button key={id} onClick={() => follow(id.toUpperCase() + '_BOT')}>
                Продолжить в {name}
              </button>
            ))}
          </div>
          <p>Для первого входа понадобятся вузовская почта и код от ВятГУ.</p>
        </>
      );
    return (
      <>
        <div>
          <h1>Привязка аккаунта ВятГУ</h1>Введите вузовскую почту и одноразовый код, выданный ВятГУ.
        </div>
        <div className="bot-channel">
          {channels[launch.provider]}
          <span>Подтверждён</span>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setSubmitted(true);
            setHint('');
            if (!busy && validCode) onClaim(email, code);
          }}
        >
          <label>
            Вузовская почта
            <input
              type="email"
              autoComplete="email"
              required
              readOnly={busy}
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                setSubmitted(false);
              }}
              placeholder="name@vyatsu.ru"
            />
          </label>
          <label>
            Одноразовый код
            <input
              required
              readOnly={busy}
              maxLength={128}
              autoComplete="one-time-code"
              value={code}
              aria-invalid={!!claimError}
              aria-describedby={claimError ? 'claim-error' : undefined}
              onChange={(event) => {
                setCode(event.target.value);
                setSubmitted(false);
              }}
              placeholder="Введите код"
            />
            {claimError && <p id="claim-error" role="alert">{claimError}</p>}
          </label>
          <div className="bot-actions">
            <button disabled={busy || !email.trim() || !code.trim()}>
              {busy ? 'Проверяем код…' : 'Подтвердить'}
            </button>
            <button
              type="button"
              onClick={() =>
                setHint('Код выдаёт вуз. Пока он действует, по нему можно подключить и Telegram, и MAX к одному профилю. Никому не передавайте код.')
              }
            >
              Где получить код?
            </button>
          </div>
        </form>
      </>
    );
  }
  return (
    <main className="bot-entry">
      <header>
        <strong>UniFlow</strong>Студенческий кабинет ВятГУ
      </header>
      <section>
        {content()}
        {hint && (status === 'claim' || status === 'relaunch' || missingGroup || status === 'error') && <p role="status">{hint}</p>}
      </section>
      {!launch && status === 'claim' && (
        <footer>
          <button onClick={() => follow('SUPPORT')}>Проблемы со входом? Обратитесь в поддержку ВятГУ.</button>
        </footer>
      )}
    </main>
  );
}
