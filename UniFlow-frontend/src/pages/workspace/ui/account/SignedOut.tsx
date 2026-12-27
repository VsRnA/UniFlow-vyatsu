import { useTheme } from '../../../../shared/theme';
import './account.css';

export function SignedOut({ complete, error, retry }: { complete: boolean; error: string; retry: () => void }) {
  const { dark } = useTheme();
  return (
    <div className={'student-account' + (dark ? ' dark' : '')}>
      <main>
        <header><h1>{complete ? 'Вход в UniFlow' : 'Выход из UniFlow'}</h1></header>
        <article className="signedOut" role="status">
          <section className="account-stack">
            {error ? <>
              <strong>Не удалось подтвердить выход</strong>
              <p role="alert">{error}</p>
              <button className="account-action" onClick={retry}>Повторить выход</button>
            </> : complete ? <>
              <strong>Вы вышли из UniFlow</strong>
              <p>Чтобы войти снова, откройте UniFlow через подключённый мессенджер MAX, VK или Telegram.</p>
            </> : <strong>Завершаем сеанс…</strong>}
          </section>
        </article>
      </main>
    </div>
  );
}
