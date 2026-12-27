import { BotAuthGate, BotSessionContext, useBotAuth } from '../features/bot-auth';
import { lazy, Suspense, useState } from 'react';
import { SignedOut } from '../pages/workspace/ui/account/SignedOut';

const StudentHome = lazy(() => import('../pages/workspace/ui/StudentHome'));

export default function App() {
  const { launch, sessionToken, status, error, claimBusy, submitClaim, signOut: disconnect, invalidateSession } = useBotAuth();

  const [exit, setExit] = useState<'pending' | 'done'>();
  const [linked, setLinked] = useState(false);
  if (exit) return <SignedOut complete={exit === 'done'} />;

  const signOutNotice = launch
    ? 'Этот мессенджер отключится от UniFlow на всех устройствах. Для нового входа понадобятся вузовская почта и действующий код.'
    : 'Текущий сеанс завершится. Чтобы войти снова, откройте UniFlow через подключённый мессенджер.';

  async function signOut() {
    setExit('pending');
    try {
      await disconnect();
      setLinked(false);
      setExit('done');
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : '';
      window.alert(`Не удалось подтвердить выход. ${message} Откройте приложение заново и повторите попытку.`);
      setExit(undefined);
    }
  }

  if (linked || status !== 'ready' || !sessionToken) {
    return (
      <BotAuthGate
        launch={launch}
        sessionToken={sessionToken}
        status={status}
        error={error}
        busy={claimBusy}
        onClaim={async (email, code) => {
          if (await submitClaim(email, code)) setLinked(true);
        }}
        onContinue={() => setLinked(false)}
      />
    );
  }

  return (
    <BotSessionContext.Provider value={{ sessionToken, invalidateSession, signOutNotice }}>
      <Suspense fallback={<div className="startup" role="status"><strong>UniFlow</strong>Загружаем кабинет…</div>}>
        <StudentHome key={sessionToken} onSignOut={signOut} />
      </Suspense>
    </BotSessionContext.Provider>
  );
}
