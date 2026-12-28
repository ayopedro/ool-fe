import { ErrorState } from '../../components/StateMessage';

export function ManualLoadError({ error, retry }: { error: string; retry: () => void }) {
  return <ErrorState onRetry={retry}>{error}</ErrorState>;
}
