import { BotAuthGate, BotSessionContext, useBotAuth } from '../features/bot-auth';
import { useState } from 'react';
import { SignedOut } from '../pages/workspace/ui/account/StudentAccount';
import StudentHome from '../pages/workspace/ui/StudentHome';

export default function App() {
  const { launch, sessionToken, status, error, claimBusy, submitClaim, invalidateSession } = useBotAuth();

  const [signedOut, setSignedOut] = useState(false);
  if (signedOut) return <SignedOut />;

  function signOut() {
    invalidateSession('');
    setSignedOut(true);
  }

  if (status !== 'ready' || !sessionToken) {
    return (
      <BotAuthGate
        launch={launch}
        status={status}
        error={error}
        busy={claimBusy}
        onClaim={submitClaim}
      />
    );
  }

  return (
    <BotSessionContext.Provider value={{ sessionToken, invalidateSession }}>
      <StudentHome onSignOut={signOut} />
    </BotSessionContext.Provider>
  );
}
