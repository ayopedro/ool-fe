import { useState, type FormEvent } from 'react';
import { ApiError } from '../../common/auth/api/auth';
import { importProblems, MAX_DEVOTIONAL_FILE_SIZE } from '../../common/devotionals/api/devotionals';
import type { DevotionalAudience, DevotionalImport } from '../../common/devotionals/api/types';
import { useImportDevotionals } from '../../common/devotionals/mutations';
import { errorMessage } from '../../common/lib/errors';

const TOO_BIG = 'The file must be 5 MiB or smaller.';

/** The import form's answers and what came of the last import. */
export function useDevotionalImport() {
  const { mutateAsync, isPending: busy } = useImportDevotionals();
  const [audience, setAudience] = useState<DevotionalAudience>('ADULT');
  const [file, setFile] = useState<File | null>(null);
  const [permitted, setPermitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [result, setResult] = useState<DevotionalImport | null>(null);
  // Changing it clears the file input.
  const [fileKey, setFileKey] = useState(0);

  function problem() {
    if (!file || !file.name.toLowerCase().endsWith('.csv')) return 'Choose a CSV file.';
    if (file.size > MAX_DEVOTIONAL_FILE_SIZE) return TOO_BIG;
    if (!permitted) return 'Confirm that we have permission to show these devotionals.';
    return null;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const invalid = problem();
    setError(invalid);
    setProblems([]);
    setResult(null);
    if (invalid || !file) return;
    try {
      setResult(await mutateAsync({ file, audience }));
      setFile(null);
      setPermitted(false);
      setFileKey((key) => key + 1);
    } catch (failure) {
      setProblems(importProblems(failure));
      setError(
        failure instanceof ApiError && failure.status === 413
          ? TOO_BIG
          : errorMessage(failure, 'The file could not be imported.'),
      );
    }
  }

  return {
    audience,
    setAudience,
    setFile,
    fileKey,
    permitted,
    setPermitted,
    busy,
    error,
    problems,
    result,
    submit,
  };
}
