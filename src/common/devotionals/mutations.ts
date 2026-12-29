import { useMutation, useQueryClient } from '@tanstack/react-query';
import { importDevotionals, removeDevotionalYear } from './api/devotionals';
import { devotionalKeys } from './queries';
import type { DevotionalAudience } from './api/types';

export function useImportDevotionals() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ file, audience }: { file: File; audience: DevotionalAudience }) =>
      importDevotionals(file, audience),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: devotionalKeys.years }),
  });
}

export function useRemoveDevotionalYear() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ year, audience }: { year: number; audience: DevotionalAudience }) =>
      removeDevotionalYear(year, audience),
    onSettled: () => queryClient.invalidateQueries({ queryKey: devotionalKeys.years }),
  });
}
