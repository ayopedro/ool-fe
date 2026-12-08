import { authenticatedRequest, optionalAuthRequest } from '../../auth/session';
import type { EditableQuestion } from '../../sunday-school/quizApi';

export type QuizResultRow = {
  questionId: string;
  prompt: string;
  options: string[];
  chosen: number | null;
  correctIndex: number;
  correct: boolean;
  explanation: string | null;
};
export type QuizEntry =
  | {
      state: 'started';
      token: string | null;
      startedAt: string;
      deadline: string | null;
      questions: { id: string; prompt: string; options: string[] }[];
    }
  | {
      state: 'submitted';
      submittedAt: string;
      score: number;
      total: number;
      results: QuizResultRow[];
    };
export type PublicQuiz = {
  code: string;
  title: string;
  description: string | null;
  open: boolean;
  questionCount: number;
  timeLimitMinutes: number | null;
  closesAt: string | null;
  entry: QuizEntry | null;
};

export type QuizStatus = 'DRAFT' | 'OPEN' | 'CLOSED';
export type QuizListItem = {
  id: string;
  code: string;
  title: string;
  status: QuizStatus;
  open: boolean;
  closesAt: string | null;
  timeLimitMinutes: number | null;
  createdAt: string;
  questionCount: number;
  entries: number;
};
export type AdminQuiz = {
  id: string;
  code: string;
  title: string;
  description: string | null;
  status: QuizStatus;
  open: boolean;
  timeLimitMinutes: number | null;
  closesAt: string | null;
  shuffle: boolean;
  entries: number;
  questions: (EditableQuestion & { id: string })[];
};
export type QuizInput = {
  title: string;
  description: string | null;
  timeLimitMinutes: number | null;
  closesAt: string | null;
  shuffle: boolean;
  questions: EditableQuestion[];
};
export type QuizResults = {
  quiz: { id: string; code: string; title: string; open: boolean; questionCount: number };
  entries: {
    id: string;
    name: string;
    email: string | null;
    kind: 'member' | 'guest';
    score: number | null;
    total: number;
    startedAt: string;
    submittedAt: string | null;
    seconds: number | null;
  }[];
  questions: {
    number: number;
    prompt: string;
    answer: string;
    correct: number;
    answered: number;
  }[];
};
export type MyQuiz = {
  code: string;
  title: string;
  score: number;
  total: number;
  submittedAt: string;
};

const byCode = (code: string) => `class-quizzes/by-code/${encodeURIComponent(code)}`;

/** Where a guest's token for a quiz is kept in this browser, so a refresh can carry on. */
const tokenKey = (code: string) => `ool-quiz-${code.toLowerCase()}`;
export function savedToken(code: string) {
  try {
    return localStorage.getItem(tokenKey(code));
  } catch {
    return null;
  }
}
export function saveToken(code: string, token: string) {
  try {
    localStorage.setItem(tokenKey(code), token);
  } catch {
    /* private mode */
  }
}

export function getQuiz(code: string) {
  const token = savedToken(code);
  return optionalAuthRequest<PublicQuiz>(
    `${byCode(code)}${token ? `?${new URLSearchParams({ token })}` : ''}`,
  );
}
export const startQuiz = (code: string, guest?: { name: string; email: string }) =>
  optionalAuthRequest<PublicQuiz>(`${byCode(code)}/start`, 'POST', guest ?? {});
export const submitQuiz = (
  code: string,
  token: string,
  answers: { questionId: string; choice: number }[],
) => optionalAuthRequest<PublicQuiz>(`${byCode(code)}/submit`, 'POST', { token, answers });
export const getMyQuizzes = () => authenticatedRequest<MyQuiz[]>('class-quizzes/mine');

export const listQuizzes = () => authenticatedRequest<QuizListItem[]>('class-quizzes');
export const getAdminQuiz = (id: string) =>
  authenticatedRequest<AdminQuiz>(`class-quizzes/${encodeURIComponent(id)}`);
export const saveQuiz = (body: QuizInput, id?: string) =>
  authenticatedRequest<AdminQuiz>(
    id ? `class-quizzes/${encodeURIComponent(id)}` : 'class-quizzes',
    id ? 'PUT' : 'POST',
    body,
  );
export const setQuizOpen = (id: string, open: boolean) =>
  authenticatedRequest<AdminQuiz>(
    `class-quizzes/${encodeURIComponent(id)}/${open ? 'open' : 'close'}`,
    'POST',
  );
export const duplicateQuiz = (id: string) =>
  authenticatedRequest<AdminQuiz>(`class-quizzes/${encodeURIComponent(id)}/duplicate`, 'POST');
export const deleteQuiz = (id: string) =>
  authenticatedRequest<null>(`class-quizzes/${encodeURIComponent(id)}`, 'DELETE');
export const getQuizResults = (id: string) =>
  authenticatedRequest<QuizResults>(`class-quizzes/${encodeURIComponent(id)}/results`);

/** The full link to share. */
export const quizLink = (code: string) => `${window.location.origin}/quiz/${code}`;
