import { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { childSummary } from '../../../common/children/birthday';
import type { Family } from '../../../common/children/types';
import { Modal } from '../../../common/components/Modal';

const count = (n: number) => (n === 0 ? 'No children' : n === 1 ? '1 child' : `${n} children`);

/** One family, the same size as the rest: its name, parents and how many children. Opens the details. */
export function FamilyCard({ family }: { family: Family }) {
  const [open, setOpen] = useState(false);
  const parents = family.parents.map((parent) => parent.name).join(' & ');
  const withoutAccount = family.parents.filter((parent) => parent.hasAccount === false);
  return (
    <li>
      <button type="button" className="family-card" onClick={() => setOpen(true)}>
        <span>
          <strong>{family.name}</strong>
          {parents && <small className="family-parents">{parents}</small>}
          <small className="family-count">{count(family.children.length)}</small>
        </span>
        <ChevronRight size={20} aria-hidden="true" />
      </button>
      <Modal
        open={open}
        title={family.name}
        description={parents || undefined}
        onClose={() => setOpen(false)}
      >
        {withoutAccount.length > 0 && (
          <p className="family-none">
            {withoutAccount.map((parent) => parent.name).join(' and ')}{' '}
            {withoutAccount.length === 1 ? 'has' : 'have'} no account yet. Their spouse added them.
          </p>
        )}
        {family.children.length > 0 ? (
          <ul className="family-children" aria-label="Children, oldest first">
            {family.children.map((child) => (
              <li key={child.id}>
                <strong>{child.name}</strong>
                <small>
                  {childSummary(child)}
                  {child.account &&
                    ` · ${child.account.status === 'joined' ? 'Has their own account' : 'Invited to their own account'}`}
                  {child.birthdayShared && ' · Birthday shared with the church'}
                </small>
              </li>
            ))}
          </ul>
        ) : (
          <p className="family-none">No children added.</p>
        )}
      </Modal>
    </li>
  );
}
