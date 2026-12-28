import type { DirectoryKind } from '../../content/directory';
import { useContent } from '../../content/ContentContext';
import { Loading } from '../../components/Loading';
import { ErrorState } from '../../components/StateMessage';

export function DirectoryState({ kind }: { kind: DirectoryKind }) {
  const { directoryStatus, retryDirectory } = useContent();
  if (directoryStatus[kind] === 'loading') return <Loading>Loading {kind}…</Loading>;
  if (directoryStatus[kind] !== 'ready')
    return (
      <ErrorState
        title={`${kind[0].toUpperCase()}${kind.slice(1)} could not be loaded`}
        onRetry={() => retryDirectory(kind)}
      >
        Check your connection, then try again.
      </ErrorState>
    );
  return null;
}
