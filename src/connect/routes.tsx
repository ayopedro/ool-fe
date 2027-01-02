import { Navigate, Route } from 'react-router-dom';
import { AskQuestion } from '../common/questions/pages/AskQuestion';
import { BibleReader } from './bible/pages/BibleReader';
import { Celebrations } from './feed/pages/Celebrations';
import { CounsellingStaff } from './counselling/pages/CounsellingStaff';
import { DeleteAccountPage } from './auth/pages/DeleteAccountPage';
import { DepartmentPage } from './departments/pages/DepartmentWall';
import { FeedbackStaff } from './recognition-feedback/pages/FeedbackStaff';
import { FellowshipDetail } from '../common/fellowships/pages/FellowshipDetail';
import { FellowshipTools } from './fellowships/components/FellowshipTools';
import { FellowshipDirectory } from '../common/fellowships/pages/Fellowships';
import { Give } from '../common/site/pages/Give';
import { GroupPage } from './groups/pages/GroupPage';
import { Groups } from '../common/groups/pages/Groups';
import { HelpBank } from '../common/help-bank/pages/HelpBank';
import { HelpBankActivity } from '../common/help-bank/pages/HelpBankActivity';
import { HelpBankOfferForm } from '../common/help-bank/pages/HelpBankOfferForm';
import { HelpBankRequestForm } from '../common/help-bank/pages/HelpBankRequestForm';
import { MemberFeed } from './feed/pages/MemberFeed';
import { MemberProfile } from './members/pages/MemberProfile';
import { Notifications } from './notifications/pages/Notifications';
import { People } from './members/pages/People';
import { PortalCalendar } from '../common/calendar/pages/Calendar';
import { PortalLayout } from './layouts/PortalLayout';
import { PrayerWall } from './prayer/pages/PrayerWall';
import { ProfileSetup, ProfileSettingsPage } from './members/pages/ProfileSetup';
import { QuestionBank } from '../common/questions/pages/QuestionBank';
import { RecognitionDetail } from './recognition-feedback/pages/RecognitionDetail';
import { RecognitionFeedback } from './recognition-feedback/pages/RecognitionFeedback';
import { RequireAuth } from '../common/auth/components/RequireAuth';
import { SubmitTestimony } from './testimonies/pages/SubmitTestimony';
import { Trivia } from './trivia/pages/Trivia';

/** The members’ portal, for signed-in people. */
export function portalRoutes() {
  return (
    <Route
      path="portal"
      element={
        <RequireAuth>
          <PortalLayout />
        </RequireAuth>
      }
    >
      <Route index element={<MemberFeed />} />
      <Route path="people" element={<People />} />
      <Route path="people/:id" element={<MemberProfile />} />
      <Route path="give" element={<Give variant="portal" />} />
      <Route path="help-bank" element={<HelpBank />} />
      <Route path="help-bank/offer" element={<HelpBankOfferForm />} />
      <Route path="help-bank/request" element={<HelpBankRequestForm />} />
      <Route path="help-bank/activity" element={<HelpBankActivity />} />
      <Route path="community" element={<Navigate to="/portal/groups" replace />} />
      <Route path="departments" element={<Groups kind="departments" />} />
      <Route path="departments/:slug" element={<DepartmentPage />} />
      <Route path="profile" element={<ProfileSetup />} />
      <Route path="profile/settings" element={<ProfileSettingsPage />} />
      <Route path="delete-account" element={<DeleteAccountPage />} />
      <Route path="notifications" element={<Notifications />} />
      <Route path="counselling" element={<CounsellingStaff />} />
      <Route path="feedback" element={<FeedbackStaff />} />
      <Route path="recognition-feedback" element={<RecognitionFeedback />} />
      <Route path="prayer-wall" element={<PrayerWall />} />
      <Route path="celebrations" element={<Celebrations />} />
      <Route path="calendar" element={<PortalCalendar />} />
      <Route path="recognitions/:id" element={<RecognitionDetail />} />
      <Route path="testimony" element={<SubmitTestimony />} />
      <Route path="groups" element={<Groups />} />
      <Route path="groups/:slug" element={<GroupPage />} />
      <Route path="fellowships" element={<FellowshipDirectory />} />
      <Route path="fellowships/:id" element={<FellowshipDetail body={FellowshipTools} />} />
      <Route path="bible" element={<BibleReader />} />
      <Route path="bible/:passageId" element={<BibleReader />} />
      <Route path="trivia" element={<Trivia />} />
      <Route path="ask" element={<AskQuestion variant="portal" />} />
      <Route path="question-bank" element={<QuestionBank variant="portal" />} />
    </Route>
  );
}
