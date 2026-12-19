import { useState } from 'react';
import { toast } from 'sonner';
import { Loading } from '../../../common/components/Loading';
import { errorMessage } from '../../../common/lib/errors';
import {
  cancelSpouseRequest,
  confirmSpouse,
  declineSpouse,
  removeSpouse,
  type SpouseState,
  useSpouse,
} from '../../../common/spouse/api';
import { SpouseAsk } from './SpouseAsk';
import './SpouseSection.css';

/** Who they're married to: asking, confirming or declining, and removing the link. */
export function SpouseSection() {
  const spouse = useSpouse();
  const [busy, setBusy] = useState(false);
  const state = spouse.data;
  const update = (next: SpouseState) => spouse.setData(next);

  async function run(action: () => Promise<SpouseState>, done: string, failed: string) {
    setBusy(true);
    try {
      update(await action());
      toast.success(done);
    } catch (failure) {
      toast.error(errorMessage(failure, failed));
    } finally {
      setBusy(false);
    }
  }

  if (spouse.error)
    return (
      <p className="profile-notice" role="alert">
        {spouse.error}{' '}
        <button className="btn btn-small" type="button" onClick={spouse.reload}>
          Try again
        </button>
      </p>
    );
  if (!state) return <Loading>Loading…</Loading>;

  return (
    <div className="spouse-section" id="spouse">
      {state.received.map((request) => (
        <div className="spouse-request" key={request.memberId}>
          <p>
            <strong>{request.name}</strong> says you’re married. Confirm it so your anniversary
            shows with both your names.
          </p>
          <div className="child-actions">
            <button
              className="btn btn-small"
              type="button"
              disabled={busy || Boolean(state.spouse)}
              onClick={() =>
                void run(
                  () => confirmSpouse(request.memberId),
                  `You and ${request.name} are now linked as a couple.`,
                  'Could not confirm it.',
                )
              }
            >
              Confirm
            </button>
            <button
              className="btn btn-small btn-ghost"
              type="button"
              disabled={busy}
              onClick={() =>
                void run(
                  () => declineSpouse(request.memberId),
                  'Request declined.',
                  'Could not decline it.',
                )
              }
            >
              Decline
            </button>
          </div>
        </div>
      ))}
      {state.spouse ? (
        <div className="spouse-linked">
          <p>
            Married to <strong>{state.spouse.name}</strong>
          </p>
          <button
            className="btn btn-small btn-ghost"
            type="button"
            disabled={busy}
            onClick={() => {
              if (!window.confirm(`Remove ${state.spouse?.name} as your spouse?`)) return;
              void run(removeSpouse, 'Your spouse was removed.', 'Could not remove them.');
            }}
          >
            Remove
          </button>
        </div>
      ) : state.sent ? (
        <div className="spouse-linked">
          <p>
            Waiting for <strong>{state.sent.name}</strong> to confirm.
          </p>
          <button
            className="btn btn-small btn-ghost"
            type="button"
            disabled={busy}
            onClick={() =>
              void run(cancelSpouseRequest, 'Request taken back.', 'Could not take it back.')
            }
          >
            Take back
          </button>
        </div>
      ) : (
        <SpouseAsk onChange={update} />
      )}
    </div>
  );
}
