import { useState, type FormEvent } from 'react';
import { ApiError } from '../../common/auth/api/auth';
import { useConfirmation } from '../../common/components/useConfirmation';
import {
  type Bulletin,
  isSunday,
  MAX_BULLETIN_SIZE,
  describeBulletin,
  replaceBulletin,
  uploadBulletin,
  deleteBulletin,
} from '../../common/bulletins/api/bulletins';
import { messageFor } from '../../common/bulletins/bulletinFormat';
import { useBulletinList } from './useBulletinList';

const capitalised = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

const isPdf = (file: File) =>
  file.name.toLowerCase().endsWith('.pdf') && (!file.type || file.type === 'application/pdf');

/** Uploading, replacing and deleting Sunday bulletins. */
export function useBulletinManager() {
  const confirm = useConfirmation();
  const list = useBulletinList();
  const [mode, setMode] = useState<'upload' | 'replace'>('upload');
  const [selectedId, setSelectedId] = useState('');
  const [date, setDate] = useState('');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  // Changing it clears the file input.
  const [fileKey, setFileKey] = useState(0);
  const [deleting, setDeleting] = useState<string | null>(null);

  /** Why the form can't be sent yet, if it can't. */
  function problem(selected: Bulletin | undefined) {
    if (mode === 'upload' && !isSunday(date)) return 'Choose a valid Sunday date.';
    if (mode === 'upload' && !title.trim()) return 'Enter a bulletin title.';
    if (mode === 'upload' && title.trim().length > 200)
      return 'The bulletin title must be 200 characters or fewer.';
    if (mode === 'replace' && (!selected || list.loading || list.error))
      return 'Select a bulletin to replace.';
    if (!file || !isPdf(file)) return 'Choose a PDF file.';
    if (file.size > MAX_BULLETIN_SIZE) return 'The PDF must be 10 MiB or smaller.';
    return null;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setSuccess(null);
    const selected = list.bulletins.find((item) => item.id === selectedId);
    const invalid = problem(selected);
    if (invalid || !file) {
      setError(invalid);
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
      setSuccess(
        `${capitalised(describeBulletin(saved))} ${mode === 'replace' ? 'replaced' : 'uploaded'}.`,
      );
      setDate('');
      setTitle('');
      setSelectedId('');
      setFile(null);
      setFileKey((n) => n + 1);
      list.refresh();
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
      setSuccess(`${capitalised(describeBulletin(bulletin))} deleted.`);
      if (selectedId === bulletin.id) setSelectedId('');
      list.refresh();
    } catch (failure) {
      const gone = failure instanceof ApiError && failure.status === 404;
      setError(gone ? 'That bulletin has already been deleted.' : messageFor(failure));
      if (gone) list.refresh();
    } finally {
      setDeleting(null);
    }
  }

  function changeMode(next: 'upload' | 'replace') {
    setMode(next);
    setError(null);
    setSuccess(null);
  }

  return {
    list,
    mode,
    changeMode,
    selectedId,
    setSelectedId,
    date,
    setDate,
    title,
    setTitle,
    setFile,
    fileKey,
    busy,
    error,
    success,
    deleting,
    submit,
    remove,
  };
}

export type BulletinManagerState = ReturnType<typeof useBulletinManager>;
