import { useLoad } from '../hooks/useLoad';
import type { QuestionAudience, QuestionStatus } from './api/questions';
import { getQuestionAccess, getMyQuestions, getPublished, getQuestionBank } from './api/questions';
import { useQuery, keepPreviousData } from '@tanstack/react-query';

export function useQuestionAccess(userId: string | undefined) {
  return useQuery({
    queryKey: ['question-bank', 'access', userId],
    queryFn: getQuestionAccess,
    enabled: Boolean(userId),
  });
}

export function useMyQuestions() {
  return useQuery({
    queryKey: ['questions', 'mine'],
    queryFn: getMyQuestions,
  });
}

export function usePublishedAnswers(audience: QuestionAudience | '', page: number) {
  return useQuery({
    queryKey: ['questions', 'published', audience, page],
    queryFn: () => getPublished(audience, page),
  });
}

export function useQuestionBank(
  audience: QuestionAudience | '',
  status: QuestionStatus | '',
  page: number,
) {
  return useLoad(
    ['question-bank', audience, status, page],
    () => getQuestionBank({ page, audience, status }),
    'Questions could not be loaded.',
    { placeholderData: keepPreviousData },
  );
}
