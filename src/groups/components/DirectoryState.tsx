import type { DirectoryKind } from '../../content/directory';
import { useContent } from '../../content/ContentContext';
import { Loading } from '../../components/Loading';

export function DirectoryState({ kind }: { kind: DirectoryKind }) {
  const { directoryStatus, retryDirectory } = useContent();
  if (directoryStatus[kind] === 'loading') return <Loading>Loading {kind}…</Loading>;
  if (directoryStatus[kind] !== 'ready')
    return (
      <div role="alert">
        <p>Unable to load {kind}. Please try again.</p>
        <button className="btn" type="button" onClick={() => retryDirectory(kind)}>
          Try again
        </button>
      </div>
    );
  return null;
}
