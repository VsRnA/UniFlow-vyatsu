import { Component, type ReactNode } from 'react';
import { useBotSession } from '../features/bot-auth';

type Props = { onSignOut: () => void; message?: string; retry?: () => void; confirm?: boolean; cancel?: () => void };

export function WorkspaceLoading({ onSignOut, message = 'Загружаем кабинет…', retry, confirm, cancel }: Props) {
  const { signOutNotice } = useBotSession();
  return (
    <main className="startup">
      <section className="startup-actions">
        <strong>UniFlow</strong>
        {confirm ? <>
          <h1>Выйти из аккаунта?</h1>
          <p>{signOutNotice}</p>
          <button onClick={cancel}>Отмена</button>
          <button onClick={onSignOut}>Выйти</button>
        </> : <>
          <p role="status">{message}</p>
          {retry && <button onClick={retry}>Повторить</button>}
          <button onClick={onSignOut}>Выйти из аккаунта</button>
        </>}
      </section>
    </main>
  );
}

export class WorkspaceBoundary extends Component<{ children: ReactNode; onSignOut: () => void }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }

  render() {
    if (!this.state.failed) return this.props.children;
    return <WorkspaceLoading message="Не удалось открыть кабинет." retry={() => window.location.reload()} onSignOut={this.props.onSignOut} />;
  }
}
