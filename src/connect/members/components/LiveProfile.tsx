import { Link } from 'react-router-dom';
import { Baby, Cake, UserRound } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { Loading } from '../../../common/components/Loading';
import { TriviaProfileSummary } from '../../trivia/components/TriviaWidgets';
import { MyQuizzes } from '../../quizzes/components/MyQuizzes';
import { useProfileForm } from '../useProfileForm';
import { ProfilePhoto } from './ProfilePhoto';
import { ProfileCompletion } from './ProfileCompletion';
import { ProfileSection } from './ProfileSection';
import { PersonalDetailsFields } from './PersonalDetailsFields';
import { SpecialDaysFields } from './SpecialDaysFields';
import { AccountSettings } from './AccountSettings';
import { ChildrenSection } from '../../children/components/ChildrenSection';
import { SpousePanel } from '../../spouse/components/SpousePanel';

export function LiveProfile() {
  const { user, loading } = useAuth();
  const profile = useProfileForm();
  const { savedMember, error, notice, loadFailed } = profile;

  return (
    <div className="profile-setup">
      <Link to="/portal" className="link">
        ← Back to the community
      </Link>
      <h1>Profile & settings</h1>
      <p>Manage your account details, privacy and the special days you share.</p>
      {user?.profile && <ProfilePhoto />}
      {user?.profile && savedMember && <ProfileCompletion details={savedMember} onProfilePage />}
      {user?.profile && <TriviaProfileSummary />}
      {user?.profile && <MyQuizzes />}
      {loading ? (
        <Loading>Loading your profile…</Loading>
      ) : !user ? null : profile.fetching ? (
        <Loading>Loading your profile…</Loading>
      ) : (
        <>
          {error && (
            <p className="profile-notice" role="alert">
              {error}
              {loadFailed && (
                <>
                  {' '}
                  <button className="btn btn-small" type="button" onClick={profile.retry}>
                    Try again
                  </button>
                </>
              )}
            </p>
          )}
          {notice && (
            <p className="profile-notice" role="status">
              {notice}
            </p>
          )}
          {!loadFailed && (
            <form className="profile-sections" onSubmit={profile.save} noValidate>
              <ProfileSection
                icon={UserRound}
                title="Personal details"
                summary="Your name, phone number and gender"
                defaultOpen
              >
                <PersonalDetailsFields profile={profile} email={user.email} />
              </ProfileSection>
              <ProfileSection
                icon={Cake}
                title="Special days & privacy"
                summary="Birthday, wedding anniversary and what you share"
              >
                <SpecialDaysFields profile={profile} />
              </ProfileSection>
            </form>
          )}
          {savedMember && (
            <div className="profile-sections">
              <SpousePanel />
              <ProfileSection
                icon={Baby}
                title="Children"
                summary="Your children's details and birthdays"
              >
                <ChildrenSection myMemberId={savedMember.id} lastName={savedMember.lastName} />
              </ProfileSection>
            </div>
          )}
          <AccountSettings isSuperAdmin={Boolean(user.isSuperAdmin)} />
        </>
      )}
    </div>
  );
}
