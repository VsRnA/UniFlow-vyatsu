import { BotAuthGate, BotSessionContext, useBotAuth } from '../features/bot-auth';
import { useState } from 'react';
import { SignedOut } from '../pages/workspace/ui/account/SignedOut';
import StudentHome from '../pages/workspace/ui/StudentHome';

export default function App() {
  const { launch, sessionToken, status, error, claimBusy, submitClaim, signOut: disconnect, invalidateSession } = useBotAuth();

  const [signingOut, setSigningOut] = useState(false);
  const [linked, setLinked] = useState(false);
  if (signingOut) return <SignedOut />;

  const signOutNotice = launch
    ? 'Этот мессенджер отключится от UniFlow на всех устройствах. Для нового входа понадобятся вузовская почта и действующий код.'
    : 'Текущий сеанс завершится. Чтобы войти снова, откройте UniFlow через подключённый мессенджер.';

  async function signOut() {
    setSigningOut(true);
    try {
      await disconnect();
      setLinked(false);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : '';
      window.alert(`Не удалось подтвердить выход. ${message} Откройте приложение заново и повторите попытку.`);
    } finally {
      setSigningOut(false);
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
      <StudentHome key={sessionToken} onSignOut={signOut} />
    </BotSessionContext.Provider>
  );
}
