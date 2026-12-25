/// <reference types="vite/client" />
import { useState } from 'react';
import type { BotLaunch } from '../model/types';
import './bot-auth.css';

type BotAuthGateProps = {
  launch: BotLaunch;
  status: 'checking' | 'claim' | 'ready' | 'error';
  error: string;
  busy: boolean;
  onClaim: (email: string, claimCode: string) => void;
  onContinue?: () => void;
};

const channels = { max: 'MAX', vk: 'VK', telegram: 'Telegram' };
const invalidCode = 'Код неверный или истёк. Проверьте код, полученный от ВятГУ.';

export default function BotAuthGate({ launch, status, error, busy, onClaim, onContinue }: BotAuthGateProps) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [hint, setHint] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const missingGroup = /нет активной группы|группа не найдена/i.test(error);
  const invalid = code.trim().length < 8 || /код.*(недействителен|истёк)/i.test(error);
  const claimError = submitted && !busy && (invalid ? invalidCode : error);
  const retry = () => window.location.reload();

  function follow(key: string) {
    const url = import.meta.env['VITE_' + key + '_URL'];
    if (url) window.location.assign(url);
    else setHint('Ссылка не настроена. Обратитесь в поддержку ВятГУ.');
  }

  function content() {
    if (status === 'checking') return <h1>Проверяем привязку аккаунта…</h1>;
    if (status === 'ready')
      return (
        <>
          <div>
            <h1>Аккаунт привязан</h1>Теперь вам доступны расписание, задания и другие учебные данные.
          </div>
          <div className="bot-person">
            <img src="/design-system/profile-avatar-reference.png" alt="" />
            <div>
              <strong>Анна Морозова</strong>ИТ-21 · 2 курс
            </div>
          </div>
          <p>В следующий раз просто откройте UniFlow в подключённом мессенджере.</p>
          <button onClick={onContinue}>Перейти в UniFlow</button>
        </>
      );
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
            if (code.trim().length >= 8) onClaim(email, code);
          }}
        >
          <label>
            Вузовская почта
            <input
              type="email"
              autoComplete="email"
              required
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
              maxLength={128}
              autoComplete="one-time-code"
              value={code}
              aria-invalid={!!claimError}
              onChange={(event) => {
                setCode(event.target.value);
                setSubmitted(false);
              }}
              placeholder="Введите код"
            />
            {claimError && <p role="alert">{claimError}</p>}
          </label>
          <div className="bot-actions">
            <button disabled={busy || !email.trim() || !code.trim()}>
              {busy ? 'Проверяем код…' : 'Подтвердить'}
            </button>
            <button
              type="button"
              onClick={() =>
                setHint('Одноразовый код выдаёт ВятГУ. Если код не получен, обратитесь в поддержку ВятГУ.')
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
        {hint && <p role="status">{hint}</p>}
      </section>
      {!launch && status === 'claim' && <footer>Проблемы со входом? Обратитесь в поддержку ВятГУ.</footer>}
    </main>
  );
}
