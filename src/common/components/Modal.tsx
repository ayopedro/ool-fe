import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { useScrollLock } from '../hooks/useScrollLock';
import './Modal.css';

export function Modal({
  open,
  title,
  description,
  onClose,
  children,
  footer,
  size = 'medium',
}: {
  open: boolean;
  title: string;
  description?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'medium' | 'large';
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  useScrollLock(open);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  if (!open) return null;
  return (
    <dialog
      ref={dialog}
      className={`app-modal app-modal-${size}`}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      // React passes events up the component tree, not the page: a dialog opened from inside a
      // post would otherwise hand its clicks, and its Escape, to the post (or dialog) behind it.
      onCancel={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
      onClick={(event) => {
        event.stopPropagation();
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="app-modal-surface">
        <header className="app-modal-header">
          <div>
            <h2 id={titleId}>{title}</h2>
            {description && <p id={descriptionId}>{description}</p>}
          </div>
          <button className="app-modal-close" type="button" aria-label="Close" onClick={onClose}>
            <X size={20} aria-hidden="true" />
          </button>
        </header>
        <div className="app-modal-body">{children}</div>
        {footer && <footer className="app-modal-footer">{footer}</footer>}
      </div>
    </dialog>
  );
}

/**
 * A dialog's Cancel and main buttons. The main button submits `form` when
 * given, and otherwise calls `onConfirm`; while `busy` it shows `busyLabel`
 * and neither can be pressed.
 */
export function ModalActions({
  onCancel,
  onConfirm,
  form,
  busy = false,
  busyLabel = 'Saving…',
  disabled = false,
  note,
  children,
}: {
  onCancel: () => void;
  onConfirm?: () => void | Promise<unknown>;
  form?: string;
  busy?: boolean;
  busyLabel?: string;
  disabled?: boolean;
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <>
      {note}
      <button className="btn btn-ghost btn-small" type="button" disabled={busy} onClick={onCancel}>
        Cancel
      </button>
      <button
        className="btn btn-small"
        type={form ? 'submit' : 'button'}
        form={form}
        disabled={busy || disabled}
        onClick={
          form || !onConfirm
            ? undefined
            : () => {
                void onConfirm();
              }
        }
      >
        {busy ? busyLabel : children}
      </button>
    </>
  );
}
