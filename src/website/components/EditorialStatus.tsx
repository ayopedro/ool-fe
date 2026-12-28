import { useContent } from '../../common/content/ContentContext';
import { Loading } from '../../common/components/Loading';
import { sanityIncomplete } from '../../common/content/sanity';
import { ErrorState } from '../../common/components/StateMessage';

export function EditorialStatus() {
  const { editorialStatus, retry } = useContent();
  if (editorialStatus === 'loading') return <Loading>Loading articles…</Loading>;
  if (editorialStatus !== 'error') return null;
  return (
    <ErrorState size="inline" onRetry={retry}>
      {sanityIncomplete ? (
        'Editorial content is unavailable: the editor configuration is incomplete.'
      ) : (
        <>Editorial content could not be loaded.</>
      )}
    </ErrorState>
  );
}
