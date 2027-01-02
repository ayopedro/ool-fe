import { Link } from 'react-router-dom';
import { Baby, Heart, UserRound, Users } from 'lucide-react';
import { useSpouse } from '../../../common/spouse/api';
import { useMyChildren, useMyParents } from '../../../common/children/queries';
import { childSummary } from '../../../common/children/birthday';

/**
 * Your family as it stands, to look at: changing it is in Profile settings. Nothing at all when
 * there's no family, so the next card takes its place.
 */
export function FamilySummary() {
  const spouse = useSpouse().data;
  const children = useMyChildren(true).data ?? [];
  const parents = useMyParents(true).data ?? [];
  const married = spouse?.spouse ?? null;
  const withoutAccount = spouse?.withoutAccount ?? null;
  if (!married && !withoutAccount && children.length === 0 && parents.length === 0) return null;

  return (
    <section className="member-profile-card family-summary" aria-labelledby="profile-family">
      <h2 id="profile-family">
        <Users size={16} aria-hidden="true" />
        {spouse?.familyNameShown ? `The ${spouse.familyNameShown}` : 'Family'}
      </h2>
      <>
        {(married || withoutAccount) && (
          <div className="member-profile-belongs">
            <h3>
              <Heart size={16} aria-hidden="true" />
              Spouse
            </h3>
            <ul>
              <li>
                {married ? (
                  <Link to={`/portal/people/${encodeURIComponent(married.memberId)}`}>
                    {married.name}
                  </Link>
                ) : (
                  <span>{withoutAccount!.name}</span>
                )}
              </li>
            </ul>
          </div>
        )}
        {children.length > 0 && (
          <div className="member-profile-belongs">
            <h3>
              <Baby size={16} aria-hidden="true" />
              Children
            </h3>
            <ul className="family-summary-children">
              {children.map((child) => (
                <li key={child.id}>
                  <strong>{child.name}</strong>
                  <small>{childSummary(child)}</small>
                </li>
              ))}
            </ul>
          </div>
        )}
        {parents.length > 0 && (
          <div className="member-profile-belongs">
            <h3>
              <UserRound size={16} aria-hidden="true" />
              Parents
            </h3>
            <ul>
              {parents.map((parent) => (
                <li key={parent.memberId}>
                  <Link to={`/portal/people/${encodeURIComponent(parent.memberId)}`}>
                    {parent.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </>
    </section>
  );
}
