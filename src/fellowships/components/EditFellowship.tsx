import type { Fellowship } from '../api/types';
import { useLoad } from '../../hooks/useLoad';
import { getMeetingLocation } from '../api/fellowships';
import { Loading } from '../../components/Loading';
import { CreateFellowshipForm } from './CreateFellowshipForm';

export function EditFellowship({
  fellowship,
  onCancel,
  onSaved,
}: {
  fellowship: Fellowship;
  onCancel: () => void;
  onSaved: (fellowship: Fellowship) => void;
}) {
  const {
    data: location,
    error,
    reload,
  } = useLoad(
    ['fellowships', fellowship.id, 'location'],
    () => getMeetingLocation(fellowship.id),
    'Meeting location could not be loaded.',
  );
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
