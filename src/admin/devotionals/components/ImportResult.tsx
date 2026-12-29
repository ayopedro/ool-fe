import type { DevotionalImport } from '../../../common/devotionals/api/types';
import { formatEventDate } from '../../../common/content/events';

/** What an import saved, and any days it skipped. */
export function ImportResult({ result }: { result: DevotionalImport }) {
  const { imported, replaced, firstDate, lastDate, missingCount, missingDates } = result;
  return (
    <div role="status">
      <p>
        Imported {imported} {imported === 1 ? 'devotional' : 'devotionals'},{' '}
        {formatEventDate(firstDate)} to {formatEventDate(lastDate)}
        {replaced > 0 && `, replacing ${replaced} already stored`}.
      </p>
      {missingCount > 0 && (
        <p>
          <strong>
            {missingCount} {missingCount === 1 ? 'day is' : 'days are'} missing in between:
          </strong>{' '}
          {missingDates.map(formatEventDate).join(', ')}
          {missingCount > missingDates.length && ' and more'}.
        </p>
      )}
    </div>
  );
}
