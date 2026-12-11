import {
  bulletinPdfUrl,
  describeBulletin,
  formatSunday,
  groupBySunday,
} from '../../../common/bulletins/api/bulletins';
import type { BulletinManagerState } from '../useBulletinManager';

/** Every uploaded bulletin by Sunday, each with a delete button. */
export function UploadedBulletins({ manager }: { manager: BulletinManagerState }) {
  const { list, busy, deleting } = manager;
  if (list.loading || list.error || list.bulletins.length === 0) return null;
  return (
    <section className="bulletins-manage" aria-labelledby="bulletins-manage-title">
      <h2 id="bulletins-manage-title">Uploaded bulletins</h2>
      <ul>
        {groupBySunday(list.bulletins).map((sunday) => (
          <li key={sunday.sundayDate}>
            <h3>
              <time dateTime={sunday.sundayDate}>{formatSunday(sunday.sundayDate)}</time>
            </h3>
            <ul>
              {sunday.bulletins.map((bulletin) => (
                <li key={bulletin.id} className="bulletins-manage-row">
                  <a
                    className="link"
                    href={bulletinPdfUrl(bulletin.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Read ${describeBulletin(bulletin)} (opens in a new tab)`}
                  >
                    {bulletin.title ?? 'Sunday bulletin'}
                  </a>
                  <button
                    className="btn btn-small btn-ghost bulletins-delete"
                    type="button"
                    disabled={busy || Boolean(deleting)}
                    onClick={() => {
                      void manager.remove(bulletin);
                    }}
                    aria-label={`Delete ${describeBulletin(bulletin)}`}
                  >
                    {deleting === bulletin.id ? 'Deleting…' : 'Delete'}
                  </button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
