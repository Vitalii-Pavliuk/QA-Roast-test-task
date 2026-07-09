import { z } from 'zod';
import { QuestionType } from '../types';

const baseQuestion = z.object({
  text: z.string().trim().min(1, 'Question text is required'),
});

const booleanQuestion = baseQuestion.extend({
  type: z.literal(QuestionType.BOOLEAN),
  correctAnswer: z.enum(['true', 'false'], {
    errorMap: () => ({ message: 'Boolean answer must be "true" or "false"' }),
  }),
});

const inputQuestion = baseQuestion.extend({
  type: z.literal(QuestionType.INPUT),
  correctAnswer: z.string().trim().min(1, 'A correct answer is required'),
});

const checkboxQuestion = baseQuestion.extend({
  type: z.literal(QuestionType.CHECKBOX),
  options: z
    .array(z.string().trim().min(1, 'Option text cannot be empty'))
    .min(2, 'Provide at least two options'),
  correctOptions: z.array(z.string().trim().min(1)).min(1, 'Mark at least one correct option'),
});

export const QuestionSchema = z
  .discriminatedUnion('type', [booleanQuestion, inputQuestion, checkboxQuestion])
  .superRefine((data, ctx) => {
    if (data.type !== QuestionType.CHECKBOX) return;

    if (new Set(data.options).size !== data.options.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['options'],
        message: 'Options must be unique',
      });
    }
    for (const correct of data.correctOptions) {
      if (!data.options.includes(correct)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['correctOptions'],
          message: `Correct option "${correct}" is not in the list of options`,
        });
      }
    }
  });

export const CreateQuizSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters'),
  questions: z.array(QuestionSchema).min(1, 'A quiz needs at least one question'),
});

export type CreateQuizInput = z.infer<typeof CreateQuizSchema>;
export type QuestionInput = z.infer<typeof QuestionSchema>;

export const IdParamSchema = z.coerce.number().int().positive('Invalid id');
