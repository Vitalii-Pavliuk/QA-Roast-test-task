import { NextFunction, Request, Response } from 'express';
import { quizService } from '../services/quizService';
import { CreateQuizSchema, IdParamSchema } from '../validators/quizValidator';

export const quizController = {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = CreateQuizSchema.parse(req.body);
      const quiz = await quizService.createQuiz(data);
      res.status(201).json(quiz);
    } catch (err) {
      next(err);
    }
  },

  async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const quizzes = await quizService.getAllQuizzes();
      res.json(quizzes);
    } catch (err) {
      next(err);
    }
  },

  async getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = IdParamSchema.parse(req.params.id);
      const quiz = await quizService.getQuizById(id);
      res.json(quiz);
    } catch (err) {
      next(err);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = IdParamSchema.parse(req.params.id);
      await quizService.deleteQuiz(id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
};
