import { useParams, Link, useNavigate } from 'react-router-dom';
import { Loading } from '../../../common/components/Loading';
import { RecognitionItem } from '../components/RecognitionItem';
import { AddRecipients } from '../components/AddRecipients';
import { useRecognition } from '../queries';
import { ErrorState } from '../../../common/components/StateMessage';
import './RecognitionFeedback.css';

export function RecognitionDetail() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: recognition, error, reload, setData } = useRecognition(id);

  return (
    <div className="section recognition-detail">
      <Link className="link" to="/portal/recognition-feedback">
        All recognitions
      </Link>
      <h1>Community recognition</h1>
      {error ? (
        <ErrorState title="This recognition could not be loaded" size="inline" onRetry={reload}>
          {error}
        </ErrorState>
      ) : !recognition ? (
        <Loading>Loading recognition…</Loading>
      ) : (
        <>
          <ul className="recognition-list">
            <RecognitionItem
              item={recognition}
              onDeleted={() => navigate('/portal/recognition-feedback', { replace: true })}
            />
          </ul>
          {recognition.canAddRecipients && (
            <AddRecipients recognition={recognition} onAdded={(updated) => setData(updated)} />
          )}
        </>
      )}
    </div>
  );
}
