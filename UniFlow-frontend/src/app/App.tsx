import { BotAuthGate, BotSessionContext, useBotAuth } from '../features/bot-auth';
import { lazy, Suspense, useEffect, useState } from 'react';
import { SignedOut } from '../pages/workspace/ui/account/SignedOut';
import { useProfile } from '../entities/user';
import { WorkspaceBoundary, WorkspaceLoading } from './WorkspaceLoading';

const loadWorkspace = () => import('../pages/workspace/ui/StudentHome');
const StudentHome = lazy(loadWorkspace);

export default function App() {
  const { launch, sessionToken, status, error, claimBusy, submitClaim, signOut: disconnect, invalidateSession } = useBotAuth();

  const [exit, setExit] = useState<'pending' | 'done'>();
  const [confirmExit, setConfirmExit] = useState(false);
  const [linked, setLinked] = useState(false);
  const [exitError, setExitError] = useState('');
  const token = status === 'ready' && !exit ? sessionToken : '';
  const { profile, error: profileError, refresh } = useProfile(token, invalidateSession);

  // Fetch code while the profile requests run, including during first-time linking.
  useEffect(() => {
    if (token) void loadWorkspace().catch(() => undefined);
  }, [token]);
  useEffect(() => {
    if (profile?.group?.role === 'teacher') {
      void import('../pages/workspace/ui/TeacherScreens').catch(() => undefined);
    }
  }, [profile]);

  if (exit) return <SignedOut complete={exit === 'done'} error={exitError} retry={signOut} />;

  const signOutNotice = launch
    ? 'Этот мессенджер отключится от UniFlow на всех устройствах. Для нового входа понадобятся вузовская почта и действующий код.'
    : 'Текущий сеанс завершится. Чтобы войти снова, откройте UniFlow через подключённый мессенджер.';

  async function signOut() {
    setExitError('');
    setExit('pending');
    try {
      await disconnect();
      setLinked(false);
      setExit('done');
    } catch (cause) {
      setExitError(cause instanceof Error && cause.name !== 'AbortError'
        ? cause.message : 'Сервер не ответил. Проверьте соединение и повторите выход.');
    }
  }

  const askToExit = () => setConfirmExit(true);
  const gate = (
    <BotAuthGate
      launch={launch}
      sessionToken={sessionToken}
      profile={profile}
      profileError={profileError}
      refresh={refresh}
      status={status}
      error={error}
      busy={claimBusy}
      onClaim={async (email, code) => {
        if (await submitClaim(email, code)) setLinked(true);
      }}
      onContinue={() => setLinked(false)}
      onSignOut={askToExit}
    />
  );
  if (!token) return gate;

  let content = gate;
  if (confirmExit) {
    content = <WorkspaceLoading confirm onSignOut={signOut} cancel={() => setConfirmExit(false)} />;
  } else if (!linked) {
    content = (
      <WorkspaceBoundary key={sessionToken} onSignOut={askToExit}>
        <Suspense fallback={<WorkspaceLoading onSignOut={askToExit} />}>
          {profile ? <StudentHome profile={profile} refresh={refresh} onSignOut={signOut} /> : (
            <WorkspaceLoading
              message={profileError ?? 'Загрузка профиля…'}
              retry={profileError ? refresh : undefined}
              onSignOut={askToExit}
            />
          )}
        </Suspense>
      </WorkspaceBoundary>
    );
  }
  return (
    <BotSessionContext.Provider value={{ sessionToken, invalidateSession, signOutNotice }}>
      {content}
    </BotSessionContext.Provider>
  );
}
