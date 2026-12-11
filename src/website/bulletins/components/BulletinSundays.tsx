import {
  type BulletinSunday,
  formatSunday,
  type Bulletin,
  describeBulletin,
  bulletinPdfUrl,
} from '../../../common/bulletins/api/bulletins';

export function BulletinSundays({ sundays }: { sundays: BulletinSunday[] }) {
  const [latest, ...previous] = sundays;
  return (
    <>
      <section className="bulletins-latest" aria-labelledby="latest-bulletin">
        <h2 id="latest-bulletin">
          {latest.bulletins.length > 1 ? 'Latest bulletins' : 'Latest bulletin'}
        </h2>
        <time className="bulletins-sunday" dateTime={latest.sundayDate}>
          {formatSunday(latest.sundayDate)}
        </time>
        <ul className="bulletins-services">
          {latest.bulletins.map((bulletin) => (
            <li key={bulletin.id}>
              <BulletinEntry bulletin={bulletin} latest />
            </li>
          ))}
        </ul>
      </section>
      {previous.length > 0 && (
        <section className="bulletins-archive" aria-labelledby="bulletin-archive">
          <h2 id="bulletin-archive">Previous Sundays</h2>
          <ul>
            {previous.map((sunday) => (
              <li key={sunday.sundayDate} className="bulletins-archive-sunday">
                <h3>
                  <time dateTime={sunday.sundayDate}>{formatSunday(sunday.sundayDate)}</time>
                </h3>
                <ul className="bulletins-services">
                  {sunday.bulletins.map((bulletin) => (
                    <li key={bulletin.id}>
                      <BulletinEntry bulletin={bulletin} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** One bulletin under its Sunday, so the date is shown once above it. */
export function BulletinEntry({
  bulletin,
  latest = false,
}: {
  bulletin: Bulletin;
  latest?: boolean;
}) {
  const description = describeBulletin(bulletin);
  return (
    <div className={`bulletin-entry${latest ? ' bulletin-entry-latest' : ''}`}>
      <span className="bulletin-title">{bulletin.title ?? 'Sunday bulletin'}</span>
      <div className="bulletin-actions">
        <a
          className={latest ? 'btn' : 'link'}
          href={bulletinPdfUrl(bulletin.id)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Read ${description} (opens in a new tab)`}
        >
          Read PDF
        </a>
        <a
          className="link"
          href={bulletinPdfUrl(bulletin.id, true)}
          aria-label={`Download ${description}`}
        >
          Download PDF
        </a>
      </div>
    </div>
  );
}
