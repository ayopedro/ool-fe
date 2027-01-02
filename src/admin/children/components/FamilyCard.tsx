import { childSummary } from '../../../common/children/birthday';
import type { Family } from '../../../common/children/types';

/** One family: the parents, then the children, oldest first. */
export function FamilyCard({ family }: { family: Family }) {
  return (
    <li className="family-card">
      <h2>{family.name}</h2>
      {family.parents.length > 0 && (
        <p className="family-parents">{family.parents.map((parent) => parent.name).join(' & ')}</p>
      )}
      {family.children.length > 0 ? (
        <ul className="family-children" aria-label={`Children of the ${family.name}`}>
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
    </li>
  );
}
