import {
  type NewcomerDetail,
  type NewcomerDetails,
  addNewcomer,
} from '../../../common/newcomers/api/newcomers';
import { useState } from 'react';
import { newcomerProblem, cleanNewcomer } from '../../../common/newcomers/form';
import { toast } from 'sonner';
import { errorMessage } from '../../../common/lib/errors';
import { Modal } from '../../../common/components/Modal';
import { NewcomerFields } from '../../../common/newcomers/components/NewcomerFields';
import { Link } from 'react-router-dom';

export function AddNewMember({
  onClose,
  onAdded,
}: {
  onClose: () => void;
  onAdded: (person: NewcomerDetail) => void;
}) {
  const [form, setForm] = useState<NewcomerDetails>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    interests: [],
    wantsVisit: false,
    createAccount: false,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  async function save() {
    const problem =
      newcomerProblem(form) ??
      (consent
        ? null
        : 'Tick the box to confirm they’re happy for the church to keep their details.');
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const person = await addNewcomer({ ...cleanNewcomer(form), consent });
      toast.success(
        person.account === 'invited'
          ? `${person.firstName} was added and emailed an invitation.`
          : person.account === 'existing'
            ? `${person.firstName} was added. They already have an account.`
            : `${person.firstName} was added.`,
      );
      onAdded(person);
    } catch (failure) {
      setError(errorMessage(failure, 'They could not be added.'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      open
      size="large"
      title="Add a new member"
      description="For example, from a welcome card on Sunday. Make sure they&rsquo;re happy for the church to keep their details."
      onClose={() => {
        if (!busy) onClose();
      }}
      footer={
        <>
          <button
            className="btn btn-ghost btn-small"
            type="button"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="btn btn-small"
            type="button"
            disabled={busy}
            onClick={() => {
              void save();
            }}
          >
            {busy ? 'Adding…' : 'Add new member'}
          </button>
        </>
      }
    >
      <div className="newcomer-team-form">
        <NewcomerFields value={form} onChange={setForm} team />
        <label className="newcomer-check is-consent">
          <input
            type="checkbox"
            checked={consent}
            disabled={busy}
            onChange={(event) => setConsent(event.target.checked)}
          />
          <span>
            <strong>They&rsquo;re happy for the church to keep their details</strong>
            <small>
              For example, they ticked the box on the welcome card. We use them to follow up, as our{' '}
              <Link className="link" to="/privacy" target="_blank">
                privacy policy
              </Link>{' '}
              explains. If they gave an email address, they&rsquo;ll get a thank-you email on Sunday
              evening.
            </small>
          </span>
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}
