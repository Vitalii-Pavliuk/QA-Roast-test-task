import type { Metadata } from 'next';
import QuizForm from '@/components/QuizForm/QuizForm';
import styles from './page.module.css';

export const metadata: Metadata = {
  title: 'Create quiz | Quiz Builder',
};

export default function CreatePage() {
  return (
    <main>
      <h1 className={styles.heading}>Create a new quiz</h1>
      <QuizForm />
    </main>
  );
}
