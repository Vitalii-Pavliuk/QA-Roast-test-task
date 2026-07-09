import { z } from 'zod';
import { QuestionType } from '@/types';

const optionSchema = z.object({
  text: z.string().trim().min(1, 'Option text cannot be empty'),
  correct: z.boolean(),
});

const questionSchema = z
  .object({
    type: z.nativeEnum(QuestionType),
    text: z.string().trim().min(1, 'Question text is required'),
    correctAnswer: z.string().optional(),
    options: z.array(optionSchema),
  })
  .superRefine((q, ctx) => {
    if (q.type === QuestionType.BOOLEAN) {
      if (q.correctAnswer !== 'true' && q.correctAnswer !== 'false') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['correctAnswer'],
          message: 'Choose True or False',
        });
      }
    }

    if (q.type === QuestionType.INPUT) {
      if (!q.correctAnswer || q.correctAnswer.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['correctAnswer'],
          message: 'A correct answer is required',
        });
      }
    }

    if (q.type === QuestionType.CHECKBOX) {
      if (q.options.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['options'],
          message: 'Provide at least two options',
        });
      }
      if (!q.options.some((o) => o.correct)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['options'],
          message: 'Mark at least one option as correct',
        });
      }
      const texts = q.options.map((o) => o.text.trim());
      if (new Set(texts).size !== texts.length) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['options'],
          message: 'Options must be unique',
        });
      }
    }
  });

export const quizFormSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters'),
  questions: z.array(questionSchema).min(1, 'Add at least one question'),
});

export type QuizFormData = z.infer<typeof quizFormSchema>;
export type QuestionFormData = z.infer<typeof questionSchema>;

/** Backend payload shape (per-type discriminated). */
export type CreateQuizPayload = {
  title: string;
  questions: Array<
    | { type: QuestionType.BOOLEAN; text: string; correctAnswer: string }
    | { type: QuestionType.INPUT; text: string; correctAnswer: string }
    | { type: QuestionType.CHECKBOX; text: string; options: string[]; correctOptions: string[] }
  >;
};

export function toCreateQuizPayload(data: QuizFormData): CreateQuizPayload {
  return {
    title: data.title.trim(),
    questions: data.questions.map((q) => {
      if (q.type === QuestionType.CHECKBOX) {
        return {
          type: QuestionType.CHECKBOX,
          text: q.text.trim(),
          options: q.options.map((o) => o.text.trim()),
          correctOptions: q.options.filter((o) => o.correct).map((o) => o.text.trim()),
        };
      }
      return {
        type: q.type,
        text: q.text.trim(),
        correctAnswer: (q.correctAnswer ?? '').trim(),
      };
    }),
  };
}

export const emptyQuestion: QuestionFormData = {
  type: QuestionType.BOOLEAN,
  text: '',
  correctAnswer: 'true',
  options: [],
};
