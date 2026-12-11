import { errorMessage } from '../lib/errors';
import { toast } from 'sonner';
import { useLoad } from '../hooks/useLoad';
import { getAdminQuiz, getQuizResults as getLessonQuizResults } from '../sunday-school/quizApi';
import { getMyQuizzes, getQuizResults, listQuizzes, getQuiz } from './api/quizzes';
import { useQuery } from '@tanstack/react-query';

export function useMyQuizzes() {
  return useQuery({ queryKey: ['quizzes', 'mine'], queryFn: getMyQuizzes });
}

export function useLessonQuizResults(lessonId: string, enabled: boolean) {
  return useLoad(
    ['lesson-quiz', lessonId, 'results'],
    () => getLessonQuizResults(lessonId),
    'Results could not be loaded.',
    { enabled },
  );
}

export function useLessonQuizAdmin(lessonId: string) {
  return useLoad(
    ['lesson-quiz', lessonId, 'admin'],
    () => getAdminQuiz(lessonId),
    'The quiz could not be loaded.',
  );
}

/** A shared quiz's results; a failure closes the modal with a message. */
export function useQuizResults(id: string, onClose: () => void) {
  return useQuery({
    queryKey: ['quizzes', 'admin', id, 'results'],
    retry: false,
    queryFn: () =>
      getQuizResults(id).catch((failure: unknown) => {
        toast.error(errorMessage(failure, 'Results could not be loaded.'));
        onClose();
        throw failure;
      }),
  });
}

export function useAdminQuizzes(allowed: boolean) {
  return useLoad(['quizzes', 'admin'], listQuizzes, 'Quizzes could not be loaded.', {
    enabled: allowed,
  });
}

export function usePublicQuiz(code: string, userId: string | undefined, enabled: boolean) {
  return useLoad(['quiz', code, userId], () => getQuiz(code), 'This quiz could not be loaded.', {
    enabled,
  });
}
