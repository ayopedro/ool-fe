import { useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { ConfirmationContext } from './useConfirmation';
import type { Confirm, Confirmation } from './useConfirmation';
import { useScrollLock } from '../hooks/useScrollLock';
import './Confirmation.css';

export function ConfirmationProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<Confirmation | null>(null);
  const resolve = useRef<((confirmed: boolean) => void) | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);

  const confirm = useCallback<Confirm>((options) => {
    if (resolve.current) return Promise.resolve(false);
    return new Promise((done) => {
      resolve.current = done;
      setRequest(options);
    });
  }, []);

  useScrollLock(Boolean(request));

  useEffect(() => {
    if (request && dialog.current && !dialog.current.open) {
      dialog.current.showModal();
      cancel.current?.focus();
    }
  }, [request]);

  useEffect(
    () => () => {
      resolve.current?.(false);
      resolve.current = null;
    },
    [],
  );

  function finish(confirmed: boolean) {
    const done = resolve.current;
    resolve.current = null;
    dialog.current?.close();
    setRequest(null);
    done?.(confirmed);
  }

  return (
    <ConfirmationContext.Provider value={confirm}>
      {children}
      {request && (
        <dialog
          ref={dialog}
          className="confirmation-dialog"
          aria-labelledby="confirmation-title"
          aria-describedby="confirmation-message"
          onCancel={(event) => {
            event.preventDefault();
            finish(false);
          }}
        >
          <h2 id="confirmation-title">Please confirm</h2>
          <p id="confirmation-message">{request.message}</p>
          <div className="confirmation-actions">
            <button
              ref={cancel}
              className="confirmation-cancel"
              type="button"
              onClick={() => finish(false)}
            >
              Cancel
            </button>
            <button className="confirmation-confirm" type="button" onClick={() => finish(true)}>
              {request.confirmLabel ?? 'Continue'}
            </button>
          </div>
        </dialog>
      )}
    </ConfirmationContext.Provider>
  );
}
