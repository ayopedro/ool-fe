import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../auth/useAuth';
import { getQuizSummary } from './quizApi';
import type { QuizSummary } from './quizApi';

/** Lessons with quizzes, keyed by lesson id. Re-fetches when the signed-in user changes. */
export function useQuizSummary(enabled: boolean, version = 0) {
  const userId = useContext(AuthContext)?.user?.id ?? '';
  const [state, setState] = useState<{ key: string; byLesson: Map<string, QuizSummary> }>({
    key: '',
    byLesson: new Map(),
  });
  const key = enabled ? `on:${userId}:${version}` : 'off';
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    getQuizSummary()
      .then((items) => {
        if (active)
          setState({ key, byLesson: new Map(items.map((item) => [item.lessonId, item])) });
      })
      .catch(() => {
        /* quizzes are optional extras */
      });
    return () => {
      active = false;
    };
  }, [enabled, key]);
  return state.key === key ? state.byLesson : new Map<string, QuizSummary>();
}
