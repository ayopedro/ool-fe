import { useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { AccessGate } from '../../../common/components/AccessGate';
import { Loading } from '../../../common/components/Loading';
import { FormError } from '../../../common/components/FormError';
import { ErrorState } from '../../../common/components/StateMessage';
import { useConfirmation } from '../../../common/components/useConfirmation';
import {
  addDeclaration,
  DECLARATIONS_KEY,
  type Declaration,
  type DeclarationInput,
  orderDeclarations,
  removeDeclaration,
  saveDeclaration,
  useDeclarations,
} from '../../../common/declarations/api';
import { errorMessage } from '../../../common/lib/errors';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import './AdminDeclarations.css';

const TITLE_MAX = 120;
const BODY_MAX = 4000;

export function AdminDeclarations() {
  return (
    <div className="admin-page declarations-admin">
      <AdminPageHeader
        eyebrow="Content"
        title="Declarations"
        description="The declarations on the website’s Declarations page, in the order shown there."
      />
      <AccessGate
        scope="declarations:manage"
        denied="An administrator account with the declarations:manage permission is required to manage declarations."
      >
        <DeclarationList />
      </AccessGate>
    </div>
  );
}

function DeclarationList() {
  const queryClient = useQueryClient();
  const confirm = useConfirmation();
  const { data, error, isPending, refetch } = useDeclarations();
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [busy, setBusy] = useState(false);

  const show = (next: Declaration[]) => queryClient.setQueryData(DECLARATIONS_KEY, next);

  async function run<T>(action: () => Promise<T>, done: string, failed: string) {
    setBusy(true);
    try {
      const result = await action();
      toast.success(done);
      return result;
    } catch (failure) {
      toast.error(errorMessage(failure, failed));
      return undefined;
    } finally {
      setBusy(false);
    }
  }

  if (isPending) return <Loading>Loading declarations…</Loading>;
  if (error)
    return (
      <ErrorState title="Declarations couldn’t be loaded" onRetry={() => void refetch()}>
        {errorMessage(error, 'Please try again.')}
      </ErrorState>
    );

  const list = data;
  async function move(index: number, by: -1 | 1) {
    const next = [...list];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    const previous = list;
    show(next);
    const saved = await run(
      () => orderDeclarations(next.map((item) => item.id)),
      'Order saved.',
      'Could not save the order.',
    );
    if (saved) show(saved);
    else show(previous);
  }

  return (
    <div className="declarations-admin-body">
      {data.length === 0 && editing !== 'new' && (
        <p className="declarations-empty">
          No declarations yet. The website says they’ll appear once they’re added.
        </p>
      )}
      {data.length > 0 && (
        <ol className="declarations-list">
          {data.map((item, index) =>
            editing === item.id ? (
              <li key={item.id}>
                <DeclarationForm
                  initial={item}
                  onCancel={() => setEditing(null)}
                  onSave={async (input) => {
                    const saved = await run(
                      () => saveDeclaration(item.id, input),
                      'Declaration saved.',
                      'Could not save the declaration.',
                    );
                    if (!saved) return;
                    show(data.map((other) => (other.id === saved.id ? saved : other)));
                    setEditing(null);
                  }}
                />
              </li>
            ) : (
              <li key={item.id} className="declaration-row">
                <div className="declaration-text">
                  <strong>{item.title}</strong>
                  <p>{item.body}</p>
                </div>
                <div className="declaration-actions">
                  <button
                    type="button"
                    className="declaration-icon"
                    aria-label={`Move ${item.title} up`}
                    title="Move up"
                    disabled={busy || index === 0}
                    onClick={() => void move(index, -1)}
                  >
                    <ArrowUp size={20} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="declaration-icon"
                    aria-label={`Move ${item.title} down`}
                    title="Move down"
                    disabled={busy || index === data.length - 1}
                    onClick={() => void move(index, 1)}
                  >
                    <ArrowDown size={20} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="declaration-icon"
                    aria-label={`Edit ${item.title}`}
                    title="Edit"
                    disabled={busy}
                    onClick={() => setEditing(item.id)}
                  >
                    <Pencil size={20} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="declaration-icon is-danger"
                    aria-label={`Remove ${item.title}`}
                    title="Remove"
                    disabled={busy}
                    onClick={async () => {
                      if (
                        !(await confirm({
                          message: `Remove “${item.title}” from the website?`,
                          confirmLabel: 'Remove',
                        }))
                      )
                        return;
                      const removed = await run(
                        () => removeDeclaration(item.id),
                        'Declaration removed.',
                        'Could not remove the declaration.',
                      );
                      if (removed) show(data.filter((other) => other.id !== item.id));
                    }}
                  >
                    <Trash2 size={20} aria-hidden="true" />
                  </button>
                </div>
              </li>
            ),
          )}
        </ol>
      )}
      {editing === 'new' ? (
        <DeclarationForm
          onCancel={() => setEditing(null)}
          onSave={async (input) => {
            const added = await run(
              () => addDeclaration(input),
              'Declaration added.',
              'Could not add the declaration.',
            );
            if (!added) return;
            show([...data, added]);
            setEditing(null);
          }}
        />
      ) : (
        <button
          type="button"
          className="btn btn-small declarations-add"
          disabled={busy}
          onClick={() => setEditing('new')}
        >
          <Plus size={20} aria-hidden="true" />
          Add a declaration
        </button>
      )}
    </div>
  );
}

function DeclarationForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: DeclarationInput;
  onSave: (input: DeclarationInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [body, setBody] = useState(initial?.body ?? '');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; body?: string }>({});

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next = {
      title: title.trim() ? undefined : 'Give it a title.',
      body: body.trim() ? undefined : 'Write the declaration.',
    };
    setErrors(next);
    if (next.title || next.body) return;
    setSaving(true);
    try {
      await onSave({ title: title.trim(), body: body.trim() });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="declaration-form" onSubmit={(event) => void submit(event)} noValidate>
      <label>
        Title
        <input
          placeholder="e.g. I am the head and not the tail"
          value={title}
          maxLength={TITLE_MAX}
          onChange={(event) => setTitle(event.target.value)}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'declaration-title-error' : undefined}
        />
        <FormError id="declaration-title-error" message={errors.title} />
      </label>
      <label>
        Declaration
        <textarea
          placeholder="The declaration, with its Bible reference"
          value={body}
          rows={6}
          maxLength={BODY_MAX}
          onChange={(event) => setBody(event.target.value)}
          aria-invalid={Boolean(errors.body)}
          aria-describedby={errors.body ? 'declaration-body-error' : 'declaration-body-hint'}
        />
        <small id="declaration-body-hint">Line breaks show as they are.</small>
        <FormError id="declaration-body-error" message={errors.body} />
      </label>
      <div className="declaration-form-actions">
        <button className="btn btn-small" type="submit" disabled={saving}>
          {saving ? 'Saving…' : initial ? 'Save' : 'Add'}
        </button>
        <button className="btn btn-small btn-ghost" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
