import { Link } from 'react-router-dom';
import { Settings } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { Loading } from '../../../common/components/Loading';
import { ErrorState } from '../../../common/components/StateMessage';
import { TriviaProfileSummary } from '../../trivia/components/TriviaWidgets';
import { MyQuizzes } from '../../quizzes/components/MyQuizzes';
import { FamilyPanel } from '../../family/components/FamilyPanel';
import { useProfileForm } from '../useProfileForm';
import { ProfilePhoto } from './ProfilePhoto';
import { ProfileCompletion } from './ProfileCompletion';

/** Their profile: photo, what's left to fill in, family, trivia and quizzes. Details and account settings are behind the settings icon. */
export function LiveProfile() {
  const { user, loading } = useAuth();
  const profile = useProfileForm();
  const { savedMember, error, loadFailed } = profile;

  return (
    <div className="profile-setup">
      <header className="profile-head">
        <h1>Your profile</h1>
        <Link
          to="/portal/profile/settings"
          className="profile-settings-link"
          aria-label="Profile settings"
          title="Profile settings"
        >
          <Settings size={24} aria-hidden="true" />
        </Link>
      </header>
      {user?.profile && <ProfilePhoto />}
      {user?.profile && savedMember && <ProfileCompletion details={savedMember} onProfilePage />}
      {loading || profile.fetching ? (
        <Loading>Loading your profile…</Loading>
      ) : loadFailed ? (
        <ErrorState title="Your profile could not be loaded" size="inline" onRetry={profile.retry}>
          {error}
        </ErrorState>
      ) : (
        savedMember && (
          <div className="profile-sections">
            <FamilyPanel myMemberId={savedMember.id} lastName={savedMember.lastName} />
          </div>
        )
      )}
      {user?.profile && <TriviaProfileSummary />}
      {user?.profile && <MyQuizzes />}
    </div>
  );
}
