import { Link } from 'react-router-dom';
import { useBulletinManager } from '../useBulletinManager';
import { BulletinUploadFields } from './BulletinUploadFields';
import { BulletinReplaceFields } from './BulletinReplaceFields';
import { UploadedBulletins } from './UploadedBulletins';

export function BulletinManager() {
  const manager = useBulletinManager();
  const { list, mode, busy, error, success, deleting } = manager;
  const cannotReplace = list.loading || Boolean(list.error) || list.bulletins.length === 0;
  return (
    <>
      <form
        className="bulletins-form"
        onSubmit={(event) => {
          void manager.submit(event);
        }}
        noValidate
      >
        <label htmlFor="bulletin-action">Action</label>
        <select
          id="bulletin-action"
          value={mode}
          disabled={busy}
          onChange={(event) =>
            manager.changeMode(event.target.value === 'replace' ? 'replace' : 'upload')
          }
        >
          <option value="upload">Upload a new bulletin</option>
          <option value="replace">Replace an existing PDF</option>
        </select>
        {mode === 'upload' ? (
          <BulletinUploadFields manager={manager} />
        ) : (
          <BulletinReplaceFields manager={manager} />
        )}
        <label htmlFor="bulletin-file">Bulletin PDF</label>
        <input
          key={manager.fileKey}
          id="bulletin-file"
          type="file"
          accept=".pdf,application/pdf"
          disabled={busy}
          onChange={(event) => manager.setFile(event.target.files?.[0] ?? null)}
          aria-describedby="bulletin-file-hint"
          required
        />
        <p id="bulletin-file-hint" className="bulletins-hint">
          PDF only, up to 10 MiB.
        </p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {success && (
          <p role="status">
            {success}{' '}
            <Link className="link" to="/bulletins">
              View bulletins
            </Link>
          </p>
        )}
        <button
          className="btn"
          type="submit"
          disabled={busy || Boolean(deleting) || (mode === 'replace' && cannotReplace)}
        >
          {busy ? 'Uploading…' : mode === 'replace' ? 'Replace PDF' : 'Upload bulletin'}
        </button>
      </form>
      <UploadedBulletins manager={manager} />
    </>
  );
}
