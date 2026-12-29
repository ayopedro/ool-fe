import { audienceLabels } from '../../../common/devotionals/api/devotionals';
import type { DevotionalAudience } from '../../../common/devotionals/api/types';
import { useDevotionalImport } from '../useDevotionalImport';
import { ImportResult } from './ImportResult';

export function DevotionalImportForm() {
  const form = useDevotionalImport();
  const { busy, error, problems, result } = form;
  return (
    <form
      className="devotionals-form"
      onSubmit={(event) => {
        void form.submit(event);
      }}
      noValidate
    >
      <label htmlFor="devotionals-audience">Who they are for</label>
      <select
        id="devotionals-audience"
        value={form.audience}
        disabled={busy}
        onChange={(event) => form.setAudience(event.target.value as DevotionalAudience)}
      >
        {Object.entries(audienceLabels).map(([value, label]) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
      <label htmlFor="devotionals-file">CSV file</label>
      <input
        key={form.fileKey}
        id="devotionals-file"
        type="file"
        accept=".csv,text/csv"
        disabled={busy}
        onChange={(event) => form.setFile(event.target.files?.[0] ?? null)}
        aria-describedby="devotionals-file-hint"
        required
      />
      <p id="devotionals-file-hint" className="devotionals-hint">
        One row per day, up to 5 MiB. Start from the{' '}
        <a className="link" href="/devotionals-template.csv" download>
          blank template
        </a>
        . Use plain text, with a line break between paragraphs. The columns from point_heading on
        can be left empty. Days already stored are replaced.
      </p>
      <label className="devotionals-permission">
        <input
          type="checkbox"
          checked={form.permitted}
          disabled={busy}
          onChange={(event) => form.setPermitted(event.target.checked)}
        />
        We have the publisher’s permission to show these devotionals on our website.
      </label>
      {error && (
        <div className="error" role="alert">
          <p>{error}</p>
          {problems.length > 0 && (
            <ul>
              {problems.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      {result && <ImportResult result={result} />}
      <button className="btn" type="submit" disabled={busy}>
        {busy ? 'Importing…' : 'Import devotionals'}
      </button>
    </form>
  );
}
