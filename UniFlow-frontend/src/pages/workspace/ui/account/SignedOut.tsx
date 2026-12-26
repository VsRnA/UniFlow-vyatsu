import './account.css';

export function SignedOut() {
  return (
    <div className="student-account">
      <main>
        <header>
          <h1>Выход из UniFlow</h1>
        </header>
        <article className="signedOut">
          <section className="account-stack">
            <strong>Отключаем мессенджер…</strong>
            <p>Для следующего входа понадобятся вузовская почта и действующий код.</p>
          </section>
        </article>
      </main>
    </div>
  );
}
