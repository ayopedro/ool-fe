import { Loading } from '../../../common/components/Loading';
import { formatSunday } from '../../../common/bulletins/api/bulletins';
import type { BulletinManagerState } from '../useBulletinManager';

/** Choosing which bulletin's PDF to replace. */
export function BulletinReplaceFields({ manager }: { manager: BulletinManagerState }) {
  const { list, selectedId, setSelectedId, busy } = manager;
  if (list.loading) return <Loading>Loading bulletins…</Loading>;
  if (list.error)
    return (
      <div role="alert">
        <p className="error">{list.error}</p>
        <button className="btn btn-ghost" type="button" onClick={list.refresh}>
          Try again
        </button>
      </div>
    );
  if (list.bulletins.length === 0) return <p>No bulletins are available to replace.</p>;
  return (
    <>
      <label htmlFor="bulletin-existing">Sunday bulletin</label>
      <select
        id="bulletin-existing"
        value={selectedId}
        disabled={busy}
        onChange={(event) => setSelectedId(event.target.value)}
        required
      >
        <option value="">Select a bulletin</option>
        {list.bulletins.map((bulletin) => (
          <option value={bulletin.id} key={bulletin.id}>
            {bulletin.title ? `${bulletin.title} — ` : ''}
            {formatSunday(bulletin.sundayDate)}
          </option>
        ))}
      </select>
    </>
  );
}
