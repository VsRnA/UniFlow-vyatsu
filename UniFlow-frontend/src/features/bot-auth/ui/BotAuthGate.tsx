import { useState } from 'react';
import { LockKeyhole, LogIn, RefreshCw } from 'lucide-react';
import type { BotLaunch } from '../model/types';

type BotAuthGateProps = {
  launch: BotLaunch;
  status: 'checking' | 'claim' | 'ready' | 'error';
  error: string;
  busy: boolean;
  onClaim: (email: string, claimCode: string) => void;
};

export default function BotAuthGate({ launch, status, error, busy, onClaim }: BotAuthGateProps) {
  const [email, setEmail] = useState('');
  const [claimCode, setClaimCode] = useState('');

  return <main className="auth-screen"><section className="auth-card">
    <div className="auth-brand"><span className="brand-mark">U</span><strong>UniFlow</strong></div>
    <h1>Войдите через бот</h1>
    <p className="muted">Учебные разделы доступны после подтверждения аккаунта ВятГУ.</p>
    {!launch && <div className="auth-note"><LockKeyhole size={18}/><span>Откройте UniFlow из бота MAX, VK или Telegram, чтобы продолжить.</span></div>}
    {status === 'checking' && <div className="auth-note"><span className="spinner"/>Проверяем привязку аккаунта…</div>}
    {status === 'error' && <div className="auth-error" role="alert">{error || 'Не удалось проверить запуск приложения. Откройте UniFlow через бота ещё раз.'}<button onClick={() => window.location.reload()}><RefreshCw size={15}/> Повторить</button></div>}
    {launch && status === 'claim' && <form className="auth-form" onSubmit={(event) => { event.preventDefault(); onClaim(email, claimCode); }}>
      <label className="field">Почта ВятГУ<input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="student@vyatsu.ru"/></label>
      <label className="field">Одноразовый код<input required minLength={8} maxLength={128} autoComplete="one-time-code" value={claimCode} onChange={(event) => setClaimCode(event.target.value)} placeholder="Код из письма"/></label>
      {error && <p className="auth-error" role="alert">{error}</p>}
      <button className="primary wide" disabled={busy}>{busy ? <><span className="spinner"/> Проверяем код…</> : <><LogIn size={17}/> Подтвердить и войти</>}</button>
    </form>}
    <small>Демо-данные в учебных разделах будут отмечены отдельно.</small>
  </section></main>;
}
