import { authenticatedRequest } from '../../auth/session';

export type TriviaDifficulty = 'EASY' | 'MEDIUM' | 'HARD';
export type TriviaStats = {
  correct: number;
  answered: number;
  streak: number;
  bestStreak: number;
  answeredToday: boolean;
};
export type TriviaToday = {
  date: string;
  question: { id: string; question: string; options: string[]; difficulty: TriviaDifficulty };
  result: {
    choice: number;
    correct: boolean;
    answerIndex: number;
    reference: string | null;
    church: { answered: number; correct: number };
  } | null;
  stats: TriviaStats;
};
export type TriviaAnswer = {
  date: string;
  choice: number;
  correct: boolean;
  question: string;
  options: string[];
  answerIndex: number;
  reference: string | null;
};
export type Page<T> = {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};
export type TriviaQuestion = {
  id: string;
  question: string;
  options: string[];
  answerIndex: number;
  reference: string | null;
  difficulty: TriviaDifficulty;
  active: boolean;
  timesAsked?: number;
  answers?: number;
};
export type TriviaBank = Page<TriviaQuestion> & {
  bank: { active: number; retired: number; daysAsked: number };
};
export type TriviaQuestionInput = Omit<TriviaQuestion, 'id' | 'timesAsked' | 'answers'>;

export const DIFFICULTY_LABELS: Record<TriviaDifficulty, string> = {
  EASY: 'Easy',
  MEDIUM: 'Medium',
  HARD: 'Hard',
};

export const getTriviaToday = () => authenticatedRequest<TriviaToday>('trivia/today');
export const answerTrivia = (questionId: string, choice: number) =>
  authenticatedRequest<TriviaToday>('trivia/today', 'POST', { questionId, choice });
export const getTriviaStats = () => authenticatedRequest<TriviaStats>('trivia/me');
export const getTriviaHistory = (page: number) =>
  authenticatedRequest<Page<TriviaAnswer>>(`trivia/me/answers?page=${page}`);

export function getTriviaBank(params: {
  page: number;
  search?: string;
  difficulty?: TriviaDifficulty | '';
  active?: 'true' | 'false' | '';
}) {
  const query = new URLSearchParams({ page: String(params.page) });
  if (params.search?.trim()) query.set('search', params.search.trim());
  if (params.difficulty) query.set('difficulty', params.difficulty);
  if (params.active) query.set('active', params.active);
  return authenticatedRequest<TriviaBank>(`trivia/questions?${query}`);
}

export const saveTriviaQuestion = (body: TriviaQuestionInput, id?: string) =>
  authenticatedRequest<TriviaQuestion>(
    id ? `trivia/questions/${encodeURIComponent(id)}` : 'trivia/questions',
    id ? 'PUT' : 'POST',
    body,
  );

/** "Sat 6 Dec" from YYYY-MM-DD. */
export function triviaDate(date: string) {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(new Date(`${date}T00:00:00Z`));
}

export const LETTERS = ['A', 'B', 'C', 'D'];
