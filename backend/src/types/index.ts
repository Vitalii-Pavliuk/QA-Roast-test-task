export enum QuestionType {
  BOOLEAN = 'boolean',
  INPUT = 'input',
  CHECKBOX = 'checkbox',
}

export interface QuestionResponse {
  id: number;
  type: QuestionType;
  text: string;
  order: number;
  correctAnswer?: string;
  options?: string[];
  correctOptions?: string[];
}

export interface QuizListItem {
  id: number;
  title: string;
  questionCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface QuizDetail {
  id: number;
  title: string;
  createdAt: string;
  updatedAt: string;
  questions: QuestionResponse[];
}
