import {
  type RecognitionPage,
  type RecognitionView,
  getRecognitions,
} from '../../../common/recognition-feedback/api/recognition-feedback';
import { useState } from 'react';
import { errorMessage } from '../../../common/lib/errors';

export function RecognitionPagination({
  offset,
  view = 'all',
  onLoaded,
}: {
  offset: number;
  view?: RecognitionView;
  onLoaded: (page: RecognitionPage) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadMore() {
    setLoading(true);
    setError(null);
    try {
      onLoaded(await getRecognitions(offset, view));
    } catch (failure) {
      setError(errorMessage(failure, 'More recognitions could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="recognition-pagination">
      {error && (
        <p className="recognition-error" role="alert">
          {error}
        </p>
      )}
      <button
        className="btn btn-ghost btn-small"
        type="button"
        disabled={loading}
        onClick={loadMore}
      >
        {loading ? 'Loading…' : 'Load more recognitions'}
      </button>
    </div>
  );
}
