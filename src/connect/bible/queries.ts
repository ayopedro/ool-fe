import { useQuery } from '@tanstack/react-query';
import {
  getBooks,
  getPassage,
  getVersions,
  savedVersion,
  saveVersion,
} from '../../common/bible/api/bible';

export function useBibleVersions() {
  return useQuery({
    queryKey: ['bible', 'versions'],
    queryFn: () =>
      getVersions().then((value) => {
        const saved = savedVersion();
        if (saved && !value.versions.some((item) => item.id === saved)) saveVersion(undefined);
        return value;
      }),
  });
}

export function useBibleBooks(version: number | undefined) {
  return useQuery({
    queryKey: ['bible', 'books', version],
    queryFn: () => getBooks(version),
  });
}

export function usePassage(passageId: string, version: number | undefined) {
  return useQuery({
    queryKey: ['bible', 'passage', passageId, version],
    queryFn: () => getPassage(passageId, version),
  });
}
