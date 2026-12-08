import { ApiError, apiRequest, getAccessToken } from '../auth/api/auth';
import { authenticatedRequest } from '../auth/session';

export type QuizSummary = {
  lessonId: string;
  questionCount: number;
  myBest: { score: number; total: number; createdAt: string } | null;
};
export type AttemptSummary = { score: number; total: number; createdAt: string };
export type MemberQuiz = {
  lesson: { id: string; title: string };
  questions: { id: string; prompt: string; options: string[] }[];
  attempts: { count: number; best: AttemptSummary | null; last: AttemptSummary | null };
};
export type GradedQuiz = {
  score: number;
  total: number;
  results: {
    questionId: string;
    chosen: number;
    correctIndex: number;
    correct: boolean;
    explanation: string | null;
  }[];
};
export type EditableQuestion = {
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string | null;
};
export type AdminQuiz = {
  lesson: { id: string; title: string };
  questions: (EditableQuestion & { id: string })[];
};
export type QuizResult = {
  name: string;
  best: { score: number; total: number };
  attempts: number;
  lastAttemptAt: string;
};

/** Public, but includes your best scores when signed in. */
export async function getQuizSummary() {
  const token = getAccessToken() ?? undefined;
  try {
    return await apiRequest<QuizSummary[]>('sunday-school-quiz/summary', { token });
  } catch (failure) {
    if (token && failure instanceof ApiError && failure.status === 401)
      return apiRequest<QuizSummary[]>('sunday-school-quiz/summary');
    throw failure;
  }
}

const lessonPath = (lessonId: string) =>
  `sunday-school-quiz/lessons/${encodeURIComponent(lessonId)}`;
export const getQuiz = (lessonId: string) => authenticatedRequest<MemberQuiz>(lessonPath(lessonId));
export const submitQuiz = (lessonId: string, answers: number[]) =>
  authenticatedRequest<GradedQuiz>(`${lessonPath(lessonId)}/attempts`, 'POST', { answers });
export const getAdminQuiz = (lessonId: string) =>
  authenticatedRequest<AdminQuiz>(`${lessonPath(lessonId)}/admin`);
export const saveQuiz = (lessonId: string, questions: EditableQuestion[]) =>
  authenticatedRequest<AdminQuiz>(lessonPath(lessonId), 'PUT', { questions });
export const getQuizResults = (lessonId: string) =>
  authenticatedRequest<QuizResult[]>(`${lessonPath(lessonId)}/results`);

/** Client-side checks that mirror the server before saving. */
export const blankQuestion = (): EditableQuestion => ({
  prompt: '',
  options: ['', ''],
  correctIndex: 0,
  explanation: '',
});

export function editorProblems(questions: EditableQuestion[]) {
  const problems: string[] = [];
  questions.forEach((question, index) => {
    const label = `Question ${index + 1}`;
    if (!question.prompt.trim()) problems.push(`${label} needs a question.`);
    const options = question.options.map((option) => option.trim());
    if (options.length < 2) problems.push(`${label} needs at least two answers.`);
    if (options.some((option) => !option)) problems.push(`${label} has an empty answer.`);
    if (new Set(options.map((option) => option.toLowerCase())).size !== options.length)
      problems.push(`${label} has duplicate answers.`);
    if (question.correctIndex < 0 || question.correctIndex >= options.length)
      problems.push(`${label} needs a correct answer.`);
  });
  return problems;
}
