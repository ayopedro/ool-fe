import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Loading } from '../../../common/components/Loading';
import { ReportButton } from '../../../common/safety/components/ReportButton';
import { BlockButton } from '../../safety/components/Blocking';
import { useMemberProfile } from '../../../common/members/queries';
import { ErrorState } from '../../../common/components/StateMessage';
import { BelongsTo, ProfileHero, RecentPosts } from '../components/MemberProfileParts';

/** What members can see about each other. */
export function MemberProfile() {
  const { id = '' } = useParams();
  const { data: profile, error, reload } = useMemberProfile(id);
  return (
    <div className="member-profile">
      <Link className="member-profile-back" to="/portal/people">
        <ArrowLeft size={16} aria-hidden="true" />
        People
      </Link>
      {error ? (
        <ErrorState onRetry={reload}>{error}</ErrorState>
      ) : !profile ? (
        <Loading>Loading profile…</Loading>
      ) : (
        <>
          <ProfileHero profile={profile}>
            {profile.isSelf ? (
              <Link
                className="btn btn-small btn-ghost member-profile-edit"
                to="/portal/profile/settings"
              >
                Edit your profile
              </Link>
            ) : (
              <div className="member-profile-safety">
                <ReportButton
                  kind="MEMBER"
                  id={profile.id}
                  author={{ memberId: profile.id, displayName: profile.name }}
                />
                <BlockButton memberId={profile.id} name={profile.firstName} />
              </div>
            )}
          </ProfileHero>
          <div className="member-profile-grid">
            <BelongsTo profile={profile} />
            <RecentPosts profile={profile} />
          </div>
        </>
      )}
    </div>
  );
}
