import './account.css';

export function SignedOut() {
  return (
    <div className="student-account">
      <main>
        <header>
          <h1>Вход в UniFlow</h1>
        </header>
        <article className="signedOut">
          <section className="account-stack">
            <strong>Вы вышли из UniFlow</strong>
            <p>Чтобы войти снова, откройте UniFlow через подключённый мессенджер MAX, VK или Telegram.</p>
          </section>
        </article>
      </main>
    </div>
  );
}
