import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import Link from 'next/link';
import './globals.css';
import styles from './layout.module.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Quiz Builder',
  description: 'Create, browse and manage quizzes.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <header className={styles.header}>
          <nav className={styles.nav}>
            <Link href="/" className={styles.brand}>
              Quiz Builder
            </Link>
            <div className={styles.navLinks}>
              <Link href="/quizzes" className={styles.navLink}>
                My Quizzes
              </Link>
              <Link href="/create" className={styles.navCta}>
                + Create Quiz
              </Link>
            </div>
          </nav>
        </header>
        <div className={styles.content}>{children}</div>
      </body>
    </html>
  );
}
