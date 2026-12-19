import Link from 'next/link';
import './globals.css';

export const metadata = {
  title: 'Zen-Money',
  description: 'Учёт доходов и расходов',
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <body>
        <header className="site-header">
          <div className="shell site-header__inner">
            <Link className="brand" href="/">Zen-Money</Link>
            <nav aria-label="Разделы приложения">
              <Link href="/">Операции</Link>
              <Link className="button button--primary" href="/add">Добавить операцию</Link>
            </nav>
          </div>
        </header>
        <main className="shell main-content">{children}</main>
      </body>
    </html>
  );
}
