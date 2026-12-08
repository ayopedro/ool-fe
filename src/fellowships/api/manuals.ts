import type { ManualKind, ManualLesson, ManualLessonInput } from './types';
import { apiRequest } from '../../auth/api/auth';
import { request } from './fellowships';

export function manualPath(kind: ManualKind) {
  return kind === 'fellowship' ? 'fellowship-manual' : 'sunday-school-manual';
}

export function getManualLessons(kind: ManualKind = 'fellowship') {
  return apiRequest<ManualLesson[]>(`${manualPath(kind)}/lessons`);
}

export function saveManualLesson(
  input: ManualLessonInput,
  id?: string,
  kind: ManualKind = 'fellowship',
) {
  return id
    ? request<ManualLesson>(`${manualPath(kind)}/lessons/${encodeURIComponent(id)}`, 'PATCH', input)
    : request<ManualLesson>(`${manualPath(kind)}/lessons`, 'POST', input);
}

export function deleteManualLesson(id: string, kind: ManualKind = 'fellowship') {
  return request<void>(`${manualPath(kind)}/lessons/${encodeURIComponent(id)}`, 'DELETE');
}
