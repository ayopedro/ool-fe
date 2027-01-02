import { Link } from 'react-router-dom';
import { Settings } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { Loading } from '../../../common/components/Loading';
import { ErrorState } from '../../../common/components/StateMessage';
import { useMemberProfile } from '../../../common/members/queries';
import { TriviaProfileSummary } from '../../trivia/components/TriviaWidgets';
import { MyQuizzes } from '../../quizzes/components/MyQuizzes';
import { FamilySummary } from '../../family/components/FamilySummary';
import { useProfileForm } from '../useProfileForm';
import { BelongsTo, ProfileHero, RecentPosts } from './MemberProfileParts';

/**
 * Your profile, much as others see it, to look at only: your header, what you belong to, your
 * family, your posts, trivia and quizzes. Changing anything is in Profile settings.
 */
export function LiveProfile() {
  const { loading } = useAuth();
  const profile = useProfileForm();
  const { savedMember, error, loadFailed } = profile;
  const page = useMemberProfile(savedMember?.id ?? '');
  const shown = savedMember ? page.data : undefined;

  return (
    <div className="member-profile your-profile">
      {loading || profile.fetching || (savedMember && !shown && !page.error) ? (
        <Loading>Loading your profile…</Loading>
      ) : loadFailed || page.error ? (
        <ErrorState
          title="Your profile could not be loaded"
          size="inline"
          onRetry={loadFailed ? profile.retry : page.reload}
        >
          {loadFailed ? error : page.error}
        </ErrorState>
      ) : (
        shown && (
          <>
            <ProfileHero profile={shown}>
              <Link
                to="/portal/profile/settings"
                className="your-profile-settings"
                aria-label="Profile settings"
                title="Profile settings"
              >
                <Settings size={24} aria-hidden="true" />
              </Link>
            </ProfileHero>
            <div className="member-profile-grid">
              <BelongsTo profile={shown} />
              <FamilySummary />
              <RecentPosts profile={shown} />
            </div>
            <TriviaProfileSummary readOnly />
            <MyQuizzes />
          </>
        )
      )}
    </div>
  );
}
