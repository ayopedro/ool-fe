import { useParams, Link } from 'react-router-dom';
import { Loading } from '../../../common/components/Loading';
import { RecognitionItem } from '../components/RecognitionItem';
import { useRecognition } from '../queries';

export function RecognitionDetail() {
  const { id = '' } = useParams();
  const { data: recognition, error, reload } = useRecognition(id);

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
