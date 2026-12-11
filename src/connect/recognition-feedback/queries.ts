import { useAuth } from '../../common/auth/useAuth';
import {
  getFeedback,
  getRecognition,
} from '../../common/recognition-feedback/api/recognition-feedback';
import { useLoad } from '../../common/hooks/useLoad';

export function useFeedback(offset: number) {
  const { request } = useAuth();
  return useLoad(
    ['feedback', offset],
    () => getFeedback(request, offset),
    'Private feedback could not be loaded.',
  );
}

export function useRecognition(id: string) {
  return useLoad(
    ['recognitions', id],
    () => getRecognition(id),
    'This recognition could not be loaded.',
  );
}
