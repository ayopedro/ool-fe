import { SERVICE_TITLES, sundayTimes } from '../../../common/bulletins/bulletinFormat';
import type { BulletinManagerState } from '../useBulletinManager';

/** The Sunday and title of a new bulletin. */
export function BulletinUploadFields({ manager }: { manager: BulletinManagerState }) {
  const { date, setDate, title, setTitle, busy } = manager;
  return (
    <>
      <label htmlFor="bulletin-date">Sunday date</label>
      <input
        id="bulletin-date"
        type="date"
        value={date}
        disabled={busy}
        onChange={(event) => setDate(event.target.value)}
        required
      />
      <label htmlFor="bulletin-title">Bulletin title</label>
      <input
        placeholder="e.g. Sunday bulletin, 5 January"
        id="bulletin-title"
        type="text"
        value={title}
        maxLength={200}
        disabled={busy}
        onChange={(event) => setTitle(event.target.value)}
        aria-describedby="bulletin-title-hint"
        required
      />
      <div className="bulletin-title-chips" role="group" aria-label="Use a service as the title">
        {SERVICE_TITLES.map((service, index) => (
          <button
            key={service}
            type="button"
            className={`bulletin-title-chip${title === service ? ' is-selected' : ''}`}
            aria-pressed={title === service}
            disabled={busy}
            onClick={() => setTitle(service)}
          >
            {service}
            {sundayTimes[index] && <span> · {sundayTimes[index].split(' ')[0]}</span>}
          </button>
        ))}
      </div>
      <p id="bulletin-title-hint" className="bulletins-hint">
        If there is a bulletin for each service, upload them one at a time with the same Sunday
        date.
      </p>
    </>
  );
}
