import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../auth/api/auth';
import { authenticatedRequest } from '../auth/session';

export type Declaration = { id: string; title: string; body: string; updatedAt: string };
export type DeclarationInput = { title: string; body: string };

export const DECLARATIONS_KEY = ['declarations'] as const;

export const getDeclarations = (signal?: AbortSignal) =>
  apiRequest<Declaration[]>('declarations', { signal });
export const addDeclaration = (input: DeclarationInput) =>
  authenticatedRequest<Declaration>('declarations', 'POST', input);
export const saveDeclaration = (id: string, input: DeclarationInput) =>
  authenticatedRequest<Declaration>(`declarations/${encodeURIComponent(id)}`, 'PATCH', input);
export const removeDeclaration = (id: string) =>
  authenticatedRequest<{ deleted: boolean }>(`declarations/${encodeURIComponent(id)}`, 'DELETE');
export const orderDeclarations = (ids: string[]) =>
  authenticatedRequest<Declaration[]>('declarations/order', 'PUT', { ids });

/** The church's declarations, in the order admins set. */
export function useDeclarations() {
  return useQuery({
    queryKey: DECLARATIONS_KEY,
    queryFn: ({ signal }) => getDeclarations(signal),
  });
}
