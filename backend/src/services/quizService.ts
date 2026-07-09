import { prisma } from '../config/prisma';
import { ApiError } from '../middleware/errorHandler';
import { CreateQuizInput } from '../validators/quizValidator';
import { QuestionType, QuizDetail, QuizListItem, QuestionResponse } from '../types';

type QuestionRow = {
  id: number;
  type: string;
  text: string;
  order: number;
  correctAnswer: string | null;
  options: string | null;
  correctOptions: string | null;
};

function parseJsonArray(value: string | null): string[] | undefined {
  if (!value) return undefined;
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : undefined;
  } catch {
    return undefined;
  }
}

function toQuestionResponse(q: QuestionRow): QuestionResponse {
  return {
    id: q.id,
    type: q.type as QuestionType,
    text: q.text,
    order: q.order,
    correctAnswer: q.correctAnswer ?? undefined,
    options: parseJsonArray(q.options),
    correctOptions: parseJsonArray(q.correctOptions),
  };
}

export class QuizService {
  async createQuiz(data: CreateQuizInput): Promise<QuizDetail> {
    const quiz = await prisma.quiz.create({
      data: {
        title: data.title,
        questions: {
          create: data.questions.map((q, idx) => ({
            type: q.type,
            text: q.text,
            order: idx,
            correctAnswer: q.type === QuestionType.CHECKBOX ? null : q.correctAnswer,
            options: q.type === QuestionType.CHECKBOX ? JSON.stringify(q.options) : null,
            correctOptions:
              q.type === QuestionType.CHECKBOX ? JSON.stringify(q.correctOptions) : null,
          })),
        },
      },
      include: { questions: { orderBy: { order: 'asc' } } },
    });

    return {
      id: quiz.id,
      title: quiz.title,
      createdAt: quiz.createdAt.toISOString(),
      updatedAt: quiz.updatedAt.toISOString(),
      questions: quiz.questions.map(toQuestionResponse),
    };
  }

  async getAllQuizzes(): Promise<QuizListItem[]> {
    const quizzes = await prisma.quiz.findMany({
      include: { _count: { select: { questions: true } } },
      orderBy: { createdAt: 'desc' },
    });

    return quizzes.map((q) => ({
      id: q.id,
      title: q.title,
      questionCount: q._count.questions,
      createdAt: q.createdAt.toISOString(),
      updatedAt: q.updatedAt.toISOString(),
    }));
  }

  async getQuizById(id: number): Promise<QuizDetail> {
    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: { questions: { orderBy: { order: 'asc' } } },
    });

    if (!quiz) {
      throw new ApiError(404, `Quiz with id ${id} not found`);
    }

    return {
      id: quiz.id,
      title: quiz.title,
      createdAt: quiz.createdAt.toISOString(),
      updatedAt: quiz.updatedAt.toISOString(),
      questions: quiz.questions.map(toQuestionResponse),
    };
  }

  async deleteQuiz(id: number): Promise<void> {
    const existing = await prisma.quiz.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, `Quiz with id ${id} not found`);
    }
    await prisma.quiz.delete({ where: { id } });
  }
}

export const quizService = new QuizService();
