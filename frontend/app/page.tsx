import Link from 'next/link';
import styles from './page.module.css';

export default function Home() {
  return (
    <main className={styles.hero}>
      <h1 className={styles.title}>Quiz Builder</h1>
      <p className={styles.subtitle}>
        Build quizzes with true/false, short-answer and multiple-choice questions, then browse and
        manage them.
      </p>
      <div className={styles.actions}>
        <Link href="/create" className={styles.primary}>
          Create a quiz
        </Link>
        <Link href="/quizzes" className={styles.secondary}>
          View my quizzes
        </Link>
      </div>
    </main>
  );
}
