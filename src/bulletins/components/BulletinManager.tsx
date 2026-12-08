import { useConfirmation } from '../../components/useConfirmation';
import { useState, useEffect, type FormEvent } from 'react';
import {
  type Bulletin,
  getBulletins,
  isSunday,
  MAX_BULLETIN_SIZE,
  describeBulletin,
  replaceBulletin,
  uploadBulletin,
  deleteBulletin,
  formatSunday,
  groupBySunday,
  bulletinPdfUrl,
} from '../api/bulletins';
import { messageFor, SERVICE_TITLES, sundayTimes } from '../bulletinFormat';
import { ApiError } from '../../auth/api/auth';
import { Loading } from '../../components/Loading';
import { Link } from 'react-router-dom';

export function BulletinManager() {
  const confirm = useConfirmation();
  const [bulletins, setBulletins] = useState<Bulletin[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [mode, setMode] = useState<'upload' | 'replace'>('upload');
  const [selectedId, setSelectedId] = useState('');
  const [date, setDate] = useState('');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getBulletins(controller.signal)
      .then((items) => {
        if (!controller.signal.aborted) setBulletins(items);
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted) setListError(messageFor(failure));
      })
      .finally(() => {
        if (!controller.signal.aborted) setListLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);

  function refreshList() {
    setListError(null);
    setListLoading(true);
    setAttempt((n) => n + 1);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setSuccess(null);
    const selected = bulletins.find((item) => item.id === selectedId);
    if (mode === 'upload' && !isSunday(date)) {
      setError('Choose a valid Sunday date.');
      return;
    }
    if (mode === 'upload' && !title.trim()) {
      setError('Enter a bulletin title.');
      return;
    }
    if (mode === 'upload' && title.trim().length > 200) {
      setError('The bulletin title must be 200 characters or fewer.');
      return;
    }
    if (mode === 'replace' && (!selected || listLoading || listError)) {
      setError('Select a bulletin to replace.');
      return;
    }
    if (
      !file ||
      !file.name.toLowerCase().endsWith('.pdf') ||
      (file.type && file.type !== 'application/pdf')
    ) {
      setError('Choose a PDF file.');
      return;
    }
    if (file.size > MAX_BULLETIN_SIZE) {
      setError('The PDF must be 10 MiB or smaller.');
      return;
    }
    setError(null);
    setBusy(true);
    try {
      if (
        mode === 'replace' &&
        selected &&
        !(await confirm({
          message: `Replace the PDF for ${describeBulletin(selected)}? The existing PDF will no longer be available.`,
          confirmLabel: 'Replace PDF',
        }))
      )
        return;
      const saved =
        mode === 'replace' && selected
          ? await replaceBulletin(selected.id, file)
          : await uploadBulletin(date, title.trim(), file);
      const name = describeBulletin(saved);
      setSuccess(
        `${name.charAt(0).toUpperCase()}${name.slice(1)} ${mode === 'replace' ? 'replaced' : 'uploaded'}.`,
      );
      setDate('');
      setTitle('');
      setSelectedId('');
      setFile(null);
      setFileKey((n) => n + 1);
      refreshList();
    } catch (failure) {
      setError(
        failure instanceof ApiError && failure.status === 413
          ? 'The PDF must be 10 MiB or smaller.'
          : messageFor(failure),
      );
    } finally {
      setBusy(false);
    }
  }

  async function remove(bulletin: Bulletin) {
    if (deleting || busy) return;
    if (
      !(await confirm({
        message: `Delete ${describeBulletin(bulletin)}? It will be taken off the website, and its PDF deleted.`,
        confirmLabel: 'Delete bulletin',
      }))
    )
      return;
    setDeleting(bulletin.id);
    setError(null);
    setSuccess(null);
    try {
      await deleteBulletin(bulletin.id);
      const name = describeBulletin(bulletin);
      setSuccess(`${name.charAt(0).toUpperCase()}${name.slice(1)} deleted.`);
      if (selectedId === bulletin.id) setSelectedId('');
      refreshList();
    } catch (failure) {
      setError(
        failure instanceof ApiError && failure.status === 404
          ? 'That bulletin has already been deleted.'
          : messageFor(failure),
      );
      if (failure instanceof ApiError && failure.status === 404) refreshList();
    } finally {
      setDeleting(null);
    }
  }

  return (
    <>
      <form
        className="bulletins-form"
        onSubmit={(event) => {
          void submit(event);
        }}
        noValidate
      >
        <label htmlFor="bulletin-action">Action</label>
        <select
          id="bulletin-action"
          value={mode}
          disabled={busy}
          onChange={(event) => {
            setMode(event.target.value === 'replace' ? 'replace' : 'upload');
            setError(null);
            setSuccess(null);
          }}
        >
          <option value="upload">Upload a new bulletin</option>
          <option value="replace">Replace an existing PDF</option>
        </select>
        {mode === 'upload' ? (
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
              id="bulletin-title"
              type="text"
              value={title}
              maxLength={200}
              disabled={busy}
              onChange={(event) => setTitle(event.target.value)}
              aria-describedby="bulletin-title-hint"
              required
            />
            <div
              className="bulletin-title-chips"
              role="group"
              aria-label="Use a service as the title"
            >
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
              If there is a bulletin for each service, upload them one at a time with the same
              Sunday date.
            </p>
          </>
        ) : (
          <>
            {listLoading ? (
              <Loading>Loading bulletins…</Loading>
            ) : listError ? (
              <div role="alert">
                <p className="error">{listError}</p>
                <button className="btn btn-ghost" type="button" onClick={refreshList}>
                  Try again
                </button>
              </div>
            ) : bulletins.length === 0 ? (
              <p>No bulletins are available to replace.</p>
            ) : (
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
                  {bulletins.map((bulletin) => (
                    <option value={bulletin.id} key={bulletin.id}>
                      {bulletin.title ? `${bulletin.title} — ` : ''}
                      {formatSunday(bulletin.sundayDate)}
                    </option>
                  ))}
                </select>
              </>
            )}
          </>
        )}
        <label htmlFor="bulletin-file">Bulletin PDF</label>
        <input
          key={fileKey}
          id="bulletin-file"
          type="file"
          accept=".pdf,application/pdf"
          disabled={busy}
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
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
          disabled={
            busy ||
            Boolean(deleting) ||
            (mode === 'replace' && (listLoading || Boolean(listError) || bulletins.length === 0))
          }
        >
          {busy ? 'Uploading…' : mode === 'replace' ? 'Replace PDF' : 'Upload bulletin'}
        </button>
      </form>
      {!listLoading && !listError && bulletins.length > 0 && (
        <section className="bulletins-manage" aria-labelledby="bulletins-manage-title">
          <h2 id="bulletins-manage-title">Uploaded bulletins</h2>
          <ul>
            {groupBySunday(bulletins).map((sunday) => (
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
                          void remove(bulletin);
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
      )}
    </>
  );
}
