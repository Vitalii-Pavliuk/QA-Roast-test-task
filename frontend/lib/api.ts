import { QuizDetail, QuizListItem } from '@/types';
import { CreateQuizPayload } from '@/lib/schema';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

interface ApiErrorDetail {
  path: string;
  message: string;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: ApiErrorDetail[]
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      ...init,
    });
  } catch {
    throw new ApiError(0, 'Could not reach the server. Is the backend running?');
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    const message = body?.error || `Request failed with status ${res.status}`;
    throw new ApiError(res.status, message, body?.details);
  }

  return body as T;
}

export const apiClient = {
  createQuiz(data: CreateQuizPayload): Promise<QuizDetail> {
    return request<QuizDetail>('/quizzes', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getQuizzes(): Promise<QuizListItem[]> {
    return request<QuizListItem[]>('/quizzes');
  },

  getQuiz(id: number): Promise<QuizDetail> {
    return request<QuizDetail>(`/quizzes/${id}`);
  },

  deleteQuiz(id: number): Promise<void> {
    return request<void>(`/quizzes/${id}`, { method: 'DELETE' });
  },
};
