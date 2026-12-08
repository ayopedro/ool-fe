import { useState } from 'react';
import { Toaster } from 'sonner';
import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Route,
  RouterProvider,
  Routes,
  useLocation,
  useParams,
} from 'react-router-dom';
import { SiteLayout } from './components/SiteLayout';
import { PortalLayout } from './components/PortalLayout';
import { AdminLayout } from './components/AdminLayout';
import { Home } from './pages/Home';
import { GroupDetail, Groups } from './pages/Groups';
import { Login } from './pages/Login';
import { SignUp } from './pages/SignUp';
import { PasswordRecovery } from './pages/PasswordRecovery';
import { Notifications } from './notifications/pages/Notifications';
import { PostDetail } from './pages/PostDetail';
import { AnnouncementDetail, Visit, Events, Gallery, Pastors } from './pages/ChurchPages';
import { Testimony, Give, Resources } from './pages/Connect';
import { PrayerRequest } from './pages/Prayer';
import { Editorial, EditorialDetail } from './pages/Editorial';
import { WatchLive } from './pages/WatchLive';
import { People } from './pages/People';
import { MemberProfile } from './pages/MemberProfile';
import { ProfileSetup } from './pages/ProfileSetup';
import { DeleteAccountPage } from './pages/DeleteAccountPage';
import { AdminOverview, AdminMembers } from './pages/AdminDashboard';
import { AdminAnnouncements, AdminEvents } from './pages/AdminDirectories';
import { EventDetail } from './pages/EventDetail';
import { Media } from './pages/Media';
import { Care } from './pages/Care';
import { Privacy } from './pages/Privacy';
import { Terms } from './pages/Terms';
import { Counselling, CounsellingStaff } from './pages/Counselling';
import { About } from './pages/About';
import { Recording } from './pages/Recording';
import { ContentProvider } from './content/ContentContext';
import { StudioRoute } from './studio/StudioRoute';
import { AuthProvider } from './auth/AuthContext';
import { RequireAuth } from './auth/RequireAuth';
import { FellowshipDetail, FellowshipDirectory } from './pages/Fellowships';
import {
  AdminFellowshipManual,
  FellowshipManual,
  FellowshipManualLesson,
} from './pages/FellowshipManual';
import { AdminNewsletter, Newsletter, NewsletterTokenAction } from './pages/Newsletter';
import { EmailUnsubscribe } from './pages/EmailUnsubscribe';
import { AdminTestimonies, SubmitTestimony } from './pages/Testimonies';
import {
  FeedbackStaff,
  RecognitionDetail,
  RecognitionFeedback,
  PublicFeedback,
} from './pages/RecognitionFeedback';
import { AdminEmailSettings } from './pages/AdminEmailSettings';
import { AdminLivestream } from './pages/AdminLivestream';
import { AdminHomepage } from './pages/AdminHomepage';
import { BibleReader } from './pages/BibleReader';
import { Trivia } from './pages/Trivia';
import { AdminTrivia } from './pages/AdminTrivia';
import { AdminQuizzes } from './pages/AdminQuizzes';
import { QuizPage } from './pages/QuizPage';
import { AskQuestion } from './pages/AskQuestion';
import { QuestionBank } from './pages/QuestionBank';
import { AdminDepartments } from './pages/AdminDepartments';
import { AdminFellowships } from './pages/AdminFellowships';
import { AdminNewMembers } from './pages/AdminNewMembers';
import { AdminReports } from './pages/AdminReports';
import { NewHere } from './pages/NewHere';
import { Csr } from './pages/Csr';
import { Calendar, PortalCalendar } from './pages/Calendar';
import { Welcome } from './pages/Welcome';
import { AdminChurchSettings } from './pages/AdminChurchSettings';
import { AdminGroups } from './pages/AdminGroups';
import { MemberFeed } from './pages/MemberFeed';
import { AdminAccess } from './pages/AdminAccess';
import { AdminAudit } from './pages/AdminAudit';
import { NotFound } from './pages/NotFound';
import { PrayerWall } from './pages/PrayerWall';
import { Celebrations } from './pages/Celebrations';
import { DepartmentPage, GroupPage } from './pages/DepartmentWall';
import { HelpBank } from './pages/HelpBank';
import { HelpBankOfferForm, HelpBankRequestForm } from './pages/HelpBankForms';
import { HelpBankActivity } from './pages/HelpBankActivity';
import { AdminHelpBank } from './pages/AdminHelpBank';
import { ConfirmationProvider } from './components/Confirmation';
import { AdminBulletins, Bulletins } from './pages/Bulletins';

export default function App() {
  const [router] = useState(() => createBrowserRouter(createRoutesFromElements(routeElements())));
  return (
    <AuthProvider>
      <ContentProvider>
        <ConfirmationProvider>
          <RouterProvider router={router} />
          <Toaster position="bottom-right" />
        </ConfirmationProvider>
      </ContentProvider>
    </AuthProvider>
  );
}

function RecognitionRedirect() {
  const { id = '' } = useParams();
  return <Navigate to={`/portal/recognitions/${encodeURIComponent(id)}`} replace />;
}

export function AppRoutes() {
  return (
    <ConfirmationProvider>
      <Routes>{routeElements()}</Routes>
    </ConfirmationProvider>
  );
}

function PublicPortalRedirect() {
  const { pathname, search, hash } = useLocation();
  const publicPath =
    pathname === '/portal/care/counselling' ? '/counselling' : pathname.slice('/portal'.length);
  return <Navigate to={`${publicPath}${search}${hash}`} replace />;
}

function routeElements() {
  return (
    <>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="groups" element={<Groups />} />
        <Route path="groups/:slug" element={<GroupDetail />} />
        <Route path="fellowships" element={<FellowshipDirectory />} />
        <Route path="fellowships/:id" element={<FellowshipDetail />} />
        <Route path="fellowship-manual" element={<FellowshipManual key="fellowship" />} />
        <Route
          path="fellowship-manual/:lessonId"
          element={<FellowshipManualLesson key="fellowship" />}
        />
        <Route path="departments" element={<Groups kind="departments" />} />
        <Route path="departments/:slug" element={<GroupDetail kind="departments" />} />
        <Route path="posts/:id" element={<PostDetail />} />
        <Route path="visit" element={<Visit />} />
        <Route path="about" element={<About />} />
        <Route path="live" element={<WatchLive />} />
        <Route path="events" element={<Events />} />
        <Route path="quiz/:code" element={<QuizPage />} />
        <Route path="ask" element={<AskQuestion />} />
        <Route path="events/:id" element={<EventDetail />} />
        <Route path="calendar" element={<Calendar />} />
        <Route path="announcements/:id" element={<AnnouncementDetail />} />
        <Route path="messages" element={<Media />} />
        <Route path="messages/recordings/:id" element={<Recording />} />
        <Route path="care" element={<Care />} />
        <Route path="privacy" element={<Privacy />} />
        <Route path="terms" element={<Terms />} />
        <Route path="counselling" element={<Counselling />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="pastors" element={<Pastors />} />
        <Route path="prayer" element={<PrayerRequest />} />
        <Route path="new" element={<NewHere />} />
        <Route path="csr" element={<Csr />} />
        <Route path="feedback" element={<PublicFeedback />} />
        <Route path="help-bank" element={<HelpBank />} />
        <Route
          path="help-bank/offer"
          element={
            <RequireAuth>
              <HelpBankOfferForm />
            </RequireAuth>
          }
        />
        <Route
          path="help-bank/request"
          element={
            <RequireAuth>
              <HelpBankRequestForm />
            </RequireAuth>
          }
        />
        <Route
          path="help-bank/activity"
          element={
            <RequireAuth>
              <HelpBankActivity />
            </RequireAuth>
          }
        />
        <Route path="testimony" element={<Testimony />} />
        <Route path="give" element={<Give />} />
        <Route path="resources" element={<Resources />} />
        <Route path="newsletter" element={<Newsletter />} />
        <Route path="bulletins" element={<Bulletins />} />
        <Route
          path="newsletter/confirm"
          element={<NewsletterTokenAction key="confirm" action="confirm" />}
        />
        <Route
          path="newsletter/unsubscribe"
          element={<NewsletterTokenAction key="unsubscribe" action="unsubscribe" />}
        />
        <Route path="email/unsubscribe" element={<EmailUnsubscribe />} />
        <Route path="sunday-school" element={<Navigate to="/sunday-school/manual" replace />} />
        <Route
          path="sunday-school/manual"
          element={<FellowshipManual key="school" kind="sunday-school" />}
        />
        <Route
          path="sunday-school/manual/:lessonId"
          element={<FellowshipManualLesson key="school" kind="sunday-school" />}
        />
        <Route path="pastors-desk" element={<Editorial kind="pastorDesk" />} />
        <Route path="pastors-desk/:id" element={<EditorialDetail kind="pastorDesk" />} />
        <Route path="devotionals" element={<Editorial kind="devotionals" />} />
        <Route path="devotionals/:id" element={<EditorialDetail kind="devotionals" />} />
      </Route>
      <Route path="login" element={<Login />} />
      <Route path="signup" element={<SignUp />} />
      <Route path="forgot-password" element={<PasswordRecovery />} />
      <Route path="welcome/:token" element={<Welcome />} />
      <Route path="studio/*" element={<StudioRoute />} />
      <Route path="admin/login" element={<Navigate to="/login" replace />} />
      <Route
        path="recognition-feedback"
        element={<Navigate to="/portal/recognition-feedback" replace />}
      />
      <Route path="recognitions/:id" element={<RecognitionRedirect />} />
      {[
        'events/*',
        'announcements/*',
        'newsletter',
        'pastors-desk/*',
        'fellowship-manual/*',
        'sunday-school/manual/*',
        'care/counselling',
      ].map((path) => (
        <Route key={path} path={`portal/${path}`} element={<PublicPortalRedirect />} />
      ))}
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
        <Route path="fellowships/:id" element={<FellowshipDetail />} />
        <Route path="bible" element={<BibleReader />} />
        <Route path="bible/:passageId" element={<BibleReader />} />
        <Route path="trivia" element={<Trivia />} />
        <Route path="ask" element={<AskQuestion variant="portal" />} />
        <Route path="question-bank" element={<QuestionBank variant="portal" />} />
      </Route>
      <Route
        path="admin"
        element={
          <RequireAuth admin>
            <AdminLayout />
          </RequireAuth>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="members" element={<AdminMembers />} />
        <Route path="events" element={<AdminEvents />} />
        <Route path="departments" element={<AdminDepartments />} />
        <Route path="fellowships" element={<AdminFellowships />} />
        <Route path="new-members" element={<AdminNewMembers />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="church-settings" element={<AdminChurchSettings />} />
        <Route path="groups" element={<AdminGroups />} />
        <Route path="access" element={<AdminAccess />} />
        <Route path="audit" element={<AdminAudit />} />
        <Route path="announcements" element={<AdminAnnouncements />} />
        <Route path="email-settings" element={<AdminEmailSettings />} />
        <Route path="livestream" element={<AdminLivestream />} />
        <Route path="homepage" element={<AdminHomepage />} />
        <Route path="help-bank" element={<AdminHelpBank />} />
        <Route path="newsletter" element={<AdminNewsletter />} />
        <Route path="bulletins" element={<AdminBulletins />} />
        <Route path="testimonies" element={<AdminTestimonies />} />
        <Route
          path="sunday-school/manual"
          element={<AdminFellowshipManual key="school" kind="sunday-school" />}
        />
        <Route path="fellowship-manual" element={<AdminFellowshipManual key="fellowship" />} />
        <Route path="trivia" element={<AdminTrivia />} />
        <Route path="quizzes" element={<AdminQuizzes />} />
        <Route path="question-bank" element={<QuestionBank />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </>
  );
}
