import { useContent } from '../../content/ContentContext';
import { Loading } from '../../components/Loading';
import { sanityIncomplete } from '../../content/sanity';

export function EditorialStatus() {
  const { editorialStatus, retry } = useContent();
  if (editorialStatus === 'loading') return <Loading>Loading articles…</Loading>;
  if (editorialStatus !== 'error') return null;
  return (
    <p role="alert">
      {sanityIncomplete ? (
        'Editorial content is unavailable: the editor configuration is incomplete.'
      ) : (
        <>
          Editorial content could not be loaded.{' '}
          <button type="button" className="link" onClick={retry}>
            Try again
          </button>
        </>
      )}
    </p>
  );
}
