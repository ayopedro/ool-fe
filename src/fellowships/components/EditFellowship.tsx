import type { Fellowship } from '../api/types';
import { Loading } from '../../components/Loading';
import { CreateFellowshipForm } from './CreateFellowshipForm';
import { useMeetingLocationDetails } from '../queries';

export function EditFellowship({
  fellowship,
  onCancel,
  onSaved,
}: {
  fellowship: Fellowship;
  onCancel: () => void;
  onSaved: (fellowship: Fellowship) => void;
}) {
  const { data: location, error, reload } = useMeetingLocationDetails(fellowship.id);
  if (error)
    return (
      <div role="alert">
        <p>{error}</p>
        <button type="button" onClick={reload}>
          Try again
        </button>
      </div>
    );
  if (!location) return <Loading>Loading fellowship details…</Loading>;
  return (
    <CreateFellowshipForm
      fellowship={fellowship}
      address={location.address}
      onCancel={onCancel}
      onCreated={onSaved}
    />
  );
}
