import { useTheme } from '../../../../shared/theme';
import './account.css';

export function SignedOut() {
  const { dark } = useTheme();
  return (
    <div className={'student-account' + (dark ? ' dark' : '')}>
      <main>
        <header><h1>Выход из UniFlow</h1></header>
        <article className="signedOut" role="status">
          <section className="account-stack">
            <strong>Завершаем сеанс…</strong>
          </section>
        </article>
      </main>
    </div>
  );
}
