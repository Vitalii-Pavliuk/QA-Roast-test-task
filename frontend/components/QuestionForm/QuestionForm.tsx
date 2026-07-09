'use client';

import { useFieldArray, useFormContext } from 'react-hook-form';
import { QuestionType } from '@/types';
import { QuizFormData } from '@/lib/schema';
import styles from './QuestionForm.module.css';

interface Props {
  index: number;
  canRemove: boolean;
  onRemove: () => void;
}

const TYPE_LABELS: Record<QuestionType, string> = {
  [QuestionType.BOOLEAN]: 'True / False',
  [QuestionType.INPUT]: 'Short answer',
  [QuestionType.CHECKBOX]: 'Multiple choice',
};

export default function QuestionForm({ index, canRemove, onRemove }: Props) {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<QuizFormData>();

  const type = watch(`questions.${index}.type`);
  const questionErrors = errors.questions?.[index];

  const {
    fields: optionFields,
    append: appendOption,
    remove: removeOption,
  } = useFieldArray({
    control,
    name: `questions.${index}.options`,
  });

  const handleTypeChange = (nextType: QuestionType) => {
    setValue(`questions.${index}.type`, nextType, { shouldValidate: false });
    if (nextType === QuestionType.BOOLEAN) {
      setValue(`questions.${index}.correctAnswer`, 'true');
      setValue(`questions.${index}.options`, []);
    } else if (nextType === QuestionType.INPUT) {
      setValue(`questions.${index}.correctAnswer`, '');
      setValue(`questions.${index}.options`, []);
    } else {
      setValue(`questions.${index}.correctAnswer`, '');
      setValue(`questions.${index}.options`, [
        { text: '', correct: false },
        { text: '', correct: false },
      ]);
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h4 className={styles.questionTitle}>Question {index + 1}</h4>
        <button
          type="button"
          onClick={onRemove}
          disabled={!canRemove}
          className={styles.removeButton}
        >
          Remove
        </button>
      </div>

      <div>
        <label className={styles.label}>Question type</label>
        <select
          value={type}
          onChange={(e) => handleTypeChange(e.target.value as QuestionType)}
          className={styles.control}
        >
          {Object.values(QuestionType).map((t) => (
            <option key={t} value={t}>
              {TYPE_LABELS[t]}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className={styles.label}>Question text</label>
        <input
          {...register(`questions.${index}.text`)}
          placeholder="Enter the question"
          className={styles.control}
        />
        {questionErrors?.text && <p className={styles.error}>{questionErrors.text.message}</p>}
      </div>

      {type === QuestionType.BOOLEAN && (
        <div>
          <label className={styles.label}>Correct answer</label>
          <div className={styles.radioGroup}>
            {['true', 'false'].map((value) => (
              <label key={value} className={styles.radioLabel}>
                <input
                  type="radio"
                  value={value}
                  {...register(`questions.${index}.correctAnswer`)}
                  className={styles.tickbox}
                />
                {value}
              </label>
            ))}
          </div>
          {questionErrors?.correctAnswer && (
            <p className={styles.error}>{questionErrors.correctAnswer.message}</p>
          )}
        </div>
      )}

      {type === QuestionType.INPUT && (
        <div>
          <label className={styles.label}>Correct answer</label>
          <input
            {...register(`questions.${index}.correctAnswer`)}
            placeholder="Expected answer"
            className={styles.control}
          />
          {questionErrors?.correctAnswer && (
            <p className={styles.error}>{questionErrors.correctAnswer.message}</p>
          )}
        </div>
      )}

      {type === QuestionType.CHECKBOX && (
        <div className={styles.options}>
          <label className={styles.label}>Options (check the correct ones)</label>
          {optionFields.map((field, optIdx) => (
            <div key={field.id} className={styles.optionRow}>
              <input
                type="checkbox"
                {...register(`questions.${index}.options.${optIdx}.correct`)}
                className={styles.tickbox}
                title="Mark as correct"
              />
              <input
                {...register(`questions.${index}.options.${optIdx}.text`)}
                placeholder={`Option ${optIdx + 1}`}
                className={styles.optionInput}
              />
              <button
                type="button"
                onClick={() => removeOption(optIdx)}
                disabled={optionFields.length <= 2}
                className={styles.removeOptionButton}
              >
                ✕
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={() => appendOption({ text: '', correct: false })}
            className={styles.addOptionButton}
          >
            + Add option
          </button>
          {questionErrors?.options && (
            <p className={styles.error}>
              {questionErrors.options.message ??
                questionErrors.options.root?.message ??
                'Please fix the options'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
