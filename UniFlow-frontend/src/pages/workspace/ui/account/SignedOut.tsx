import { useTheme } from '../../../../shared/theme';
import './account.css';

export function SignedOut({ pending }: { pending: boolean }) {
  const { dark } = useTheme();
  return (
    <div className={'student-account' + (dark ? ' dark' : '')}>
      <main>
        <header><h1>Вход в UniFlow</h1></header>
        <article className="signedOut" role="status">
          <section className="account-stack">
            <strong>{pending ? 'Завершаем сеанс…' : 'Вы вышли из UniFlow'}</strong>
            {!pending && <p>Чтобы войти снова, откройте UniFlow через подключённый мессенджер MAX, VK или Telegram.</p>}
          </section>
        </article>
      </main>
    </div>
  );
}
