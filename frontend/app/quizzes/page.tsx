'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { apiClient, ApiError } from '@/lib/api';
import { QuizListItem } from '@/types';
import styles from './page.module.css';

export default function QuizzesPage() {
  const [quizzes, setQuizzes] = useState<QuizListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const fetchQuizzes = useCallback(async () => {
    try {
      const data = await apiClient.getQuizzes();
      setQuizzes(data);
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void (async () => {
      await fetchQuizzes();
    })();
  }, [fetchQuizzes]);

  const handleRetry = () => {
    setLoading(true);
    setError(null);
    fetchQuizzes();
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this quiz? This cannot be undone.')) return;
    setDeletingId(id);
    try {
      await apiClient.deleteQuiz(id);
      setQuizzes((prev) => prev.filter((q) => q.id !== id));
    } catch (err) {
      alert(err instanceof ApiError ? err.message : 'Failed to delete quiz');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <main className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>My quizzes</h1>
        <Link href="/create" className={styles.newButton}>
          + New quiz
        </Link>
      </div>

      {error && (
        <div className={styles.errorBox}>
          {error}{' '}
          <button onClick={handleRetry} className={styles.retryButton}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <p className={styles.status}>Loading…</p>
      ) : quizzes.length === 0 && !error ? (
        <div className={styles.emptyBox}>
          <p className={styles.emptyText}>
            No quizzes yet.{' '}
            <Link href="/create" className={styles.inlineLink}>
              Create your first one
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className={styles.grid}>
          {quizzes.map((quiz) => (
            <div key={quiz.id} className={styles.card}>
              <Link href={`/quizzes/${quiz.id}`} className={styles.cardLink}>
                <h3 className={styles.cardTitle}>{quiz.title}</h3>
                <p className={styles.cardMeta}>
                  {quiz.questionCount} {quiz.questionCount === 1 ? 'question' : 'questions'}
                </p>
              </Link>
              <button
                onClick={() => handleDelete(quiz.id)}
                disabled={deletingId === quiz.id}
                className={styles.deleteButton}
              >
                {deletingId === quiz.id ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
