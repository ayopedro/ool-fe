import { Users } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import {
  useChildLinkRequests,
  useMyChildren,
  useMyParents,
} from '../../../common/children/queries';
import { useSpouse } from '../../../common/spouse/api';
import { ChildrenSection } from '../../children/components/ChildrenSection';
import { ProfileSection } from '../../members/components/ProfileSection';
import { SpouseSection } from '../../spouse/components/SpouseSection';
import { familySummary } from '../familySummary';
import { ChildLinkRequests } from './ChildLinkRequests';
import { FamilyName } from './FamilyName';
import { ParentsList } from './ParentsList';
import './FamilyPanel.css';

const ANCHORS = ['#family', '#spouse', '#children'];

/**
 * The Family card on the profile page: spouse, children and, for someone a parent added as a
 * child, their parents. It opens itself when someone is waiting for an answer.
 */
export function FamilyPanel({
  myMemberId,
  lastName,
  fixed = false,
}: {
  myMemberId: string;
  lastName: string;
  /** Always open, with no toggle. */
  fixed?: boolean;
}) {
  const { hash } = useLocation();
  const spouse = useSpouse();
  const children = useMyChildren(true);
  const parents = useMyParents(true).data ?? [];
  const linkRequests = useChildLinkRequests().data?.length ?? 0;
  const waiting = (spouse.data?.received.length ?? 0) + linkRequests;
  return (
    <ProfileSection
      icon={Users}
      title="Family"
      summary={familySummary({
        waiting,
        spouse: spouse.data?.spouse?.name ?? spouse.data?.withoutAccount?.name ?? null,
        children: children.data?.length ?? 0,
        parents: parents.length,
      })}
      defaultOpen={ANCHORS.includes(hash) || waiting > 0}
      fixed={fixed}
    >
      <div className="family-panel" id="family">
        {spouse.data?.familyNameShown && (
          <p className="family-panel-name">The {spouse.data.familyNameShown}</p>
        )}
        <ChildLinkRequests />
        {parents.length > 0 && (
          <section aria-labelledby="family-parents">
            <h3 id="family-parents">Your parents</h3>
            <ParentsList parents={parents} />
          </section>
        )}
        <section aria-labelledby="family-spouse">
          <h3 id="family-spouse">Spouse</h3>
          <SpouseSection />
          {spouse.data && <FamilyName state={spouse.data} onChange={spouse.setData} />}
        </section>
        <section aria-labelledby="family-children" id="children">
          <h3 id="family-children">Children</h3>
          <ChildrenSection myMemberId={myMemberId} lastName={lastName} />
        </section>
      </div>
    </ProfileSection>
  );
}
