import type { Profile } from '../types';
import { Modal } from '../../../common/components/Modal';
import { type AccessStart, useAssignAccess } from '../useAssignAccess';
import { AccessLookup } from './AccessLookup';
import { AccessPerson } from './AccessPerson';
import { AccessRoleFields } from './AccessRoleFields';

type Props = {
  profiles: Profile[];
  canManage: boolean;
  onClose: () => void;
  /** Opens on this person instead of the search. */
  start?: AccessStart;
};

export function AssignAccessModal({ profiles, canManage, onClose, start }: Props) {
  const state = useAssignAccess(profiles, onClose, start);
  const { target, busy } = state;
  const editing = target && canManage && !target.isSuperAdmin;
  return (
    <Modal
      open
      title={canManage ? 'Assign access' : 'Look up user'}
      description={
        target
          ? undefined
          : canManage
            ? 'Find a person, then choose what they can access.'
            : 'Check the role and permissions someone has.'
      }
      onClose={onClose}
      footer={
        editing ? (
          <>
            <button className="btn btn-ghost btn-small" type="button" onClick={onClose}>
              Cancel
            </button>
            <button
              className="btn btn-small"
              type="submit"
              form="access-assign-form"
              disabled={state.cannotSave}
            >
              {busy ? 'Saving…' : 'Save access'}
            </button>
          </>
        ) : target ? (
          <button className="btn btn-ghost btn-small" type="button" onClick={onClose}>
            Done
          </button>
        ) : undefined
      }
    >
      {target ? (
        <div className="access-assign">
          <AccessPerson state={state} target={target} />
          {editing && <AccessRoleFields state={state} profiles={profiles} />}
        </div>
      ) : (
        <AccessLookup state={state} canManage={canManage} />
      )}
    </Modal>
  );
}
