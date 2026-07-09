'use client';

import { useState } from 'react';
import { FormProvider, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { apiClient, ApiError } from '@/lib/api';
import { emptyQuestion, QuizFormData, quizFormSchema, toCreateQuizPayload } from '@/lib/schema';
import QuestionForm from '../QuestionForm/QuestionForm';
import styles from './QuizForm.module.css';

export default function QuizForm() {
  const router = useRouter();
  const [submitError, setSubmitError] = useState<string | null>(null);

  const methods = useForm<QuizFormData>({
    resolver: zodResolver(quizFormSchema),
    defaultValues: {
      title: '',
      questions: [emptyQuestion],
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = methods;

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'questions',
  });

  const onSubmit = async (data: QuizFormData) => {
    setSubmitError(null);
    try {
      const created = await apiClient.createQuiz(toCreateQuizPayload(data));
      router.push(`/quizzes/${created.id}`);
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : 'Something went wrong. Please try again.';
      setSubmitError(message);
    }
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
        <div>
          <label className={styles.label}>Quiz title</label>
          <input
            {...register('title')}
            placeholder="e.g. JavaScript Fundamentals"
            className={styles.input}
          />
          {errors.title && <p className={styles.error}>{errors.title.message}</p>}
        </div>

        <div className={styles.section}>
          <h3 className={styles.sectionTitle}>Questions</h3>
          {fields.map((field, index) => (
            <QuestionForm
              key={field.id}
              index={index}
              canRemove={fields.length > 1}
              onRemove={() => remove(index)}
            />
          ))}
          {errors.questions?.root && (
            <p className={styles.error}>{errors.questions.root.message}</p>
          )}
          <button type="button" onClick={() => append(emptyQuestion)} className={styles.addButton}>
            + Add question
          </button>
        </div>

        {submitError && <div className={styles.submitError}>{submitError}</div>}

        <button type="submit" disabled={isSubmitting} className={styles.submitButton}>
          {isSubmitting ? 'Creating…' : 'Create quiz'}
        </button>
      </form>
    </FormProvider>
  );
}
