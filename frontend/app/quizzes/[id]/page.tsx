'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { apiClient, ApiError } from '@/lib/api';
import { QuestionType, QuizDetail } from '@/types';
import styles from './page.module.css';

const TYPE_LABELS: Record<QuestionType, string> = {
  [QuestionType.BOOLEAN]: 'True / False',
  [QuestionType.INPUT]: 'Short answer',
  [QuestionType.CHECKBOX]: 'Multiple choice',
};

export default function QuizDetailPage() {
  const params = useParams<{ id: string }>();
  const id = Number(params.id);
  const idValid = Number.isInteger(id) && id > 0;

  const [quiz, setQuiz] = useState<QuizDetail | null>(null);
  const [loading, setLoading] = useState(idValid);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!idValid) return;
    let active = true;
    (async () => {
      try {
        const data = await apiClient.getQuiz(id);
        if (active) setQuiz(data);
      } catch (err) {
        if (active) setError(err instanceof ApiError ? err.message : 'Quiz not found');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, idValid]);

  if (!idValid || error || (!loading && !quiz)) {
    return (
      <main className={styles.containerCenter}>
        <p className={styles.errorText}>
          {!idValid ? 'Invalid quiz id' : error || 'Quiz not found'}
        </p>
        <Link href="/quizzes" className={styles.backLink}>
          ← Back to quizzes
        </Link>
      </main>
    );
  }

  if (loading || !quiz) return <p className={styles.status}>Loading…</p>;

  return (
    <main className={styles.container}>
      <Link href="/quizzes" className={styles.backLink}>
        ← Back to quizzes
      </Link>

      <h1 className={styles.title}>{quiz.title}</h1>
      <p className={styles.meta}>
        {quiz.questions.length} {quiz.questions.length === 1 ? 'question' : 'questions'}
      </p>

      <div className={styles.list}>
        {quiz.questions.map((q, idx) => (
          <div key={q.id} className={styles.card}>
            <div className={styles.cardHeader}>
              <h3 className={styles.questionText}>
                {idx + 1}. {q.text}
              </h3>
              <span className={styles.typeBadge}>{TYPE_LABELS[q.type]}</span>
            </div>

            {q.type === QuestionType.CHECKBOX && q.options ? (
              <ul className={styles.optionList}>
                {q.options.map((opt, i) => {
                  const isCorrect = q.correctOptions?.includes(opt);
                  return (
                    <li key={i} className={styles.optionItem}>
                      <input
                        type="checkbox"
                        disabled
                        checked={!!isCorrect}
                        className={styles.checkbox}
                      />
                      <span className={isCorrect ? styles.optionCorrect : styles.optionText}>
                        {opt}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              q.correctAnswer && (
                <p className={styles.answer}>
                  Correct answer: <strong className={styles.answerValue}>{q.correctAnswer}</strong>
                </p>
              )
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
