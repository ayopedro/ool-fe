import { Link } from 'react-router-dom';
import { Settings } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { Loading } from '../../../common/components/Loading';
import { ErrorState } from '../../../common/components/StateMessage';
import { useMemberProfile } from '../../../common/members/queries';
import { TriviaProfileSummary } from '../../trivia/components/TriviaWidgets';
import { MyQuizzes } from '../../quizzes/components/MyQuizzes';
import { FamilyPanel } from '../../family/components/FamilyPanel';
import { useProfileForm } from '../useProfileForm';
import { ProfileCompletion } from './ProfileCompletion';
import { BelongsTo, ProfileHero, RecentPosts } from './MemberProfileParts';

/**
 * Your profile, much as others see it: your header, what's left to fill in, what you belong to,
 * your posts, your family, trivia and quizzes. Editing is behind the settings icon.
 */
export function LiveProfile() {
  const { user, loading } = useAuth();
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
            {user?.profile && savedMember && (
              <ProfileCompletion details={savedMember} onProfilePage />
            )}
            <div className="member-profile-grid">
              <BelongsTo profile={shown} />
              <FamilyPanel myMemberId={savedMember!.id} lastName={savedMember!.lastName} fixed />
            </div>
            <RecentPosts profile={shown} />
            <TriviaProfileSummary />
            <MyQuizzes />
          </>
        )
      )}
    </div>
  );
}
