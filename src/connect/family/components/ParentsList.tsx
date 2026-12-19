import { Link } from 'react-router-dom';
import type { Parent } from '../../../common/children/types';

/** The parents who added this member as a child before they had their own account. */
export function ParentsList({ parents }: { parents: Parent[] }) {
  return (
    <ul className="family-parents">
      {parents.map((parent) => (
        <li key={parent.memberId}>
          {parent.photoUrl ? (
            <img src={parent.photoUrl} alt="" width={36} height={36} />
          ) : (
            <span aria-hidden="true">
              {parent.firstName.charAt(0)}
              {parent.lastName.charAt(0)}
            </span>
          )}
          <Link className="link" to={`/portal/people/${encodeURIComponent(parent.memberId)}`}>
            {parent.name}
          </Link>
        </li>
      ))}
    </ul>
  );
}
