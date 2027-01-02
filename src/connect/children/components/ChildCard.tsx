import { useState } from 'react';
import { Cake } from 'lucide-react';
import { toast } from 'sonner';
import { childSummary } from '../../../common/children/birthday';
import type { Child } from '../../../common/children/types';
import { errorMessage } from '../../../common/lib/errors';
import { useChildActions } from '../useChildActions';
import { ChildEditor } from './ChildEditor';
import { ChildInviter } from './ChildInviter';
import { ChildNote } from './ChildNote';
import { GuardianAdder } from './GuardianAdder';
import type { SpousePerson } from '../../../common/spouse/api';

type Mode = 'view' | 'edit' | 'guardian' | 'invite';

/** One child on the parent’s profile, with what the parent can do. */
export function ChildCard({
  child,
  myMemberId,
  spouse,
}: {
  child: Child;
  myMemberId?: string;
  /** Their confirmed spouse, offered as this child's other parent if they aren't already. */
  spouse?: SpousePerson | null;
}) {
  const actions = useChildActions();
  const [mode, setMode] = useState<Mode>('view');
  const [removing, setRemoving] = useState(false);
  const others = child.guardians.filter((guardian) => guardian.memberId !== myMemberId);
  const done = () => setMode('view');
  const offerSpouse =
    spouse && !child.guardians.some((guardian) => guardian.memberId === spouse.memberId)
      ? spouse
      : null;
  const [addingSpouse, setAddingSpouse] = useState(false);

  async function addSpouse(person: SpousePerson) {
    setAddingSpouse(true);
    try {
      await actions.addGuardian(child, { id: person.memberId, name: person.name });
    } catch (failure) {
      toast.error(errorMessage(failure, `Could not add ${person.name}.`));
    } finally {
      setAddingSpouse(false);
    }
  }

  async function remove() {
    const alsoDeletes = others.length === 0;
    const message = child.account
      ? `Take ${child.firstName} out of your family? Their own account stays.`
      : alsoDeletes
        ? `Remove ${child.firstName}? Their details will be deleted.`
        : `Take ${child.firstName} off your profile? ${others.map((g) => g.name).join(' and ')} will still have them.`;
    if (!window.confirm(message)) return;
    setRemoving(true);
    try {
      await actions.remove(child);
    } catch (failure) {
      toast.error(errorMessage(failure, 'Could not remove them.'));
      setRemoving(false);
    }
  }

  if (mode === 'edit')
    return (
      <li className="child-card">
        <ChildEditor
          child={child}
          onSave={async (values) => {
            await actions.update(child.id, values);
            done();
          }}
          onCancel={done}
        />
      </li>
    );

  return (
    <li className="child-card">
      <div className="child-summary">
        <span className="child-cake" aria-hidden="true">
          <Cake size={20} />
        </span>
        <span>
          <strong>{child.name}</strong>
          <small>{childSummary(child)}</small>
          {!child.account && (
            <small>
              {child.birthdayShared
                ? 'Birthday shared with the church'
                : 'Birthday private to you and other parents'}
            </small>
          )}
          {others.length > 0 && (
            <small>Also looked after by {others.map((g) => g.name).join(' and ')}</small>
          )}
        </span>
      </div>
      {mode === 'view' && (
        <ChildNote
          child={child}
          onCancelLink={() => {
            actions
              .cancelLink(child)
              .catch((failure) => toast.error(errorMessage(failure, 'Could not take it back.')));
          }}
        />
      )}
      {mode === 'guardian' && (
        <GuardianAdder
          child={child}
          onAdd={(member) => actions.addGuardian(child, member)}
          onDone={done}
        />
      )}
      {mode === 'invite' && (
        <ChildInviter
          child={child}
          onInvite={(email) => actions.invite(child, email)}
          onDone={done}
        />
      )}
      {mode === 'view' && (
        <div className="child-actions">
          {!child.account && (
            <button
              className="btn btn-small btn-ghost"
              type="button"
              onClick={() => setMode('edit')}
            >
              Edit
            </button>
          )}
          {offerSpouse && (
            <button
              className="btn btn-small"
              type="button"
              disabled={addingSpouse}
              onClick={() => void addSpouse(offerSpouse)}
            >
              {addingSpouse ? 'Adding…' : `Add ${offerSpouse.firstName} as a parent`}
            </button>
          )}
          <button
            className="btn btn-small btn-ghost"
            type="button"
            onClick={() => setMode('guardian')}
          >
            Add a parent
          </button>
          {child.canHaveAccount && !child.linkRequested && (
            <button className="btn btn-small" type="button" onClick={() => setMode('invite')}>
              Give them an account
            </button>
          )}
          <button
            className="btn btn-small btn-ghost"
            type="button"
            disabled={removing}
            onClick={() => {
              void remove();
            }}
          >
            {removing ? 'Removing…' : child.account ? 'Take out of family' : 'Remove'}
          </button>
        </div>
      )}
    </li>
  );
}
