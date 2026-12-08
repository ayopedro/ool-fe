import { useContext, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AuthContext } from '../auth/useAuth';
import { getQuizSummary } from './quizApi';
import type { QuizSummary } from './quizApi';

/** Lessons with quizzes, keyed by lesson id. Re-fetches when the signed-in user changes. */
export function useQuizSummary(enabled: boolean, version = 0) {
  const userId = useContext(AuthContext)?.user?.id ?? '';
  // Quizzes are optional extras: on failure there are simply none.
  const { data } = useQuery({
    queryKey: ['quiz-summary', userId, version],
    queryFn: getQuizSummary,
    enabled,
  });
  return useMemo(
    () =>
      new Map<string, QuizSummary>(
        enabled ? (data ?? []).map((item) => [item.lessonId, item]) : [],
      ),
    [enabled, data],
  );
}
