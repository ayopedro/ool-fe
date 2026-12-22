import { authenticatedRequest, optionalAuthRequest } from '../../auth/session';

export type QuestionAudience = 'PASTOR' | 'SUNDAY_SCHOOL';
export type QuestionStatus = 'NEW' | 'ANSWERED' | 'ARCHIVED';
export const AUDIENCE_LABELS: Record<QuestionAudience, string> = {
  PASTOR: 'The pastor',
  SUNDAY_SCHOOL: 'The Sunday school',
};
/** For the middle of a sentence: "a question for the Sunday school". */
export const AUDIENCE_NAMES: Record<QuestionAudience, string> = {
  PASTOR: 'the pastor',
  SUNDAY_SCHOOL: 'the Sunday school',
};

export type Page<T> = {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};
export type PublishedQuestion = {
  id: string;
  audience: QuestionAudience;
  question: string;
  answer: string;
  publishedAt: string;
};
export type MyQuestion = {
  id: string;
  audience: QuestionAudience;
  body: string;
  anonymous: boolean;
  status: QuestionStatus;
  answer: string | null;
  answeredAt: string | null;
  published: boolean;
  createdAt: string;
};
export type StaffQuestion = {
  id: string;
  audience: QuestionAudience;
  question: string;
  status: QuestionStatus;
  asker: {
    kind: 'member' | 'anonymous-member' | 'visitor' | 'anonymous';
    name: string | null;
    email: string | null;
  };
  canReply: boolean;
  answer: string | null;
  answeredAt: string | null;
  answeredBy: string | null;
  published: boolean;
  publicQuestion: string | null;
  createdAt: string;
};
export type QuestionBank = Page<StaffQuestion> & {
  audiences: QuestionAudience[];
  counts: Partial<Record<QuestionStatus, number>>;
};

export const askQuestion = (body: {
  audience: QuestionAudience;
  question: string;
  name?: string;
  email?: string;
  anonymous?: boolean;
}) => optionalAuthRequest<{ id: string }>('question-bank', 'POST', body);

export function getPublished(audience: QuestionAudience | '', page: number) {
  const query = new URLSearchParams({ page: String(page) });
  if (audience) query.set('audience', audience);
  return optionalAuthRequest<Page<PublishedQuestion>>(`question-bank/published?${query}`);
}

export const getMyQuestions = () => authenticatedRequest<MyQuestion[]>('question-bank/mine');
/** Which questions you answer, and the Sunday school department whose wall shows its questions. */
export type QuestionAccess = {
  audiences: QuestionAudience[];
  sundaySchool?: { id: string; slug: string } | null;
};

export const getQuestionAccess = () => authenticatedRequest<QuestionAccess>('question-bank/access');

export function getQuestionBank(params: {
  page: number;
  audience?: QuestionAudience | '';
  status?: QuestionStatus | '';
}) {
  const query = new URLSearchParams({ page: String(params.page) });
  if (params.audience) query.set('audience', params.audience);
  if (params.status) query.set('status', params.status);
  return authenticatedRequest<QuestionBank>(`question-bank?${query}`);
}

export const answerQuestion = (
  id: string,
  body: { answer: string; notify?: boolean; publish?: boolean; publicQuestion?: string },
) =>
  authenticatedRequest<StaffQuestion & { emailed: boolean }>(
    `question-bank/${encodeURIComponent(id)}/answer`,
    'PUT',
    body,
  );
export const publishQuestion = (id: string, published: boolean, publicQuestion?: string | null) =>
  authenticatedRequest<StaffQuestion>(`question-bank/${encodeURIComponent(id)}/publish`, 'PUT', {
    published,
    publicQuestion,
  });
export const archiveQuestion = (id: string, archived: boolean) =>
  authenticatedRequest<StaffQuestion>(`question-bank/${encodeURIComponent(id)}/status`, 'PUT', {
    archived,
  });
