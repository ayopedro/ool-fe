import { useParams, Link } from 'react-router-dom';
import { useLoad } from '../../hooks/useLoad';
import { getRecognition } from '../api/recognition-feedback';
import { Loading } from '../../components/Loading';
import { RecognitionItem } from '../components/RecognitionItem';

export function RecognitionDetail() {
  const { id = '' } = useParams();
  const {
    data: recognition,
    error,
    reload,
  } = useLoad(
    ['recognitions', id],
    () => getRecognition(id),
    'This recognition could not be loaded.',
  );

  return (
    <div className="section recognition-detail">
      <Link className="link" to="/portal/recognition-feedback">
        All recognitions
      </Link>
      <h1>Community recognition</h1>
      {error ? (
        <p className="recognition-error" role="alert">
          This recognition could not be loaded. {error}{' '}
          <button className="recognition-text-button" type="button" onClick={reload}>
            Try again
          </button>
        </p>
      ) : !recognition ? (
        <Loading>Loading recognition…</Loading>
      ) : (
        <ul className="recognition-list">
          <RecognitionItem item={recognition} />
        </ul>
      )}
    </div>
  );
}
