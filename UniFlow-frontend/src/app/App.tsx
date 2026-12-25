import { BotAuthGate, BotSessionContext, useBotAuth } from '../features/bot-auth';
import { useState } from 'react';
import { SignedOut } from '../pages/workspace/ui/account/StudentAccount';
import StudentHome from '../pages/workspace/ui/StudentHome';

export default function App() {
  const { launch, sessionToken, status, error, claimBusy, submitClaim, invalidateSession } = useBotAuth();

  const [signedOut, setSignedOut] = useState(false);
  const [linked, setLinked] = useState(false);
  if (signedOut) return <SignedOut />;

  function signOut() {
    invalidateSession('');
    setSignedOut(true);
  }

  if (linked || status !== 'ready' || !sessionToken) {
    return (
      <BotAuthGate
        launch={launch}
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
    <BotSessionContext.Provider value={{ sessionToken, invalidateSession }}>
      <StudentHome key={sessionToken} onSignOut={signOut} />
    </BotSessionContext.Provider>
  );
}
