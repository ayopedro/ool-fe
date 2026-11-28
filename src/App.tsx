import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { SiteLayout } from './components/SiteLayout'
import { PortalLayout } from './components/PortalLayout'
import { AdminLayout } from './components/AdminLayout'
import { Home } from './pages/Home'
import { GroupDetail, Groups } from './pages/Groups'
import { Login } from './pages/Login'
import { SignUp } from './pages/SignUp'
import { PasswordRecovery } from './pages/PasswordRecovery'
import { Notifications } from './pages/Notifications'
import { HelpBankActivity } from './pages/HelpBankActivity'
import { AdminContent } from './pages/AdminContent'
import { AdminLivestream } from './pages/AdminLivestream'
import { PostDetail } from './pages/PostDetail'
import { Visit, Events, Gallery, Pastors } from './pages/ChurchPages'
import { Testimony, Give, Resources } from './pages/Connect'
import { PrayerRequest, PrayerWall } from './pages/Prayer'
import { Editorial, EditorialDetail } from './pages/Editorial'
import { WatchLive } from './pages/WatchLive'
import { MemberWall } from './pages/MemberWall'
import { GroupWall } from './pages/GroupWall'
import { PersonWall } from './pages/PersonWall'
import { People } from './pages/People'
import { ProfileSetup } from './pages/ProfileSetup'
import { HelpBank, HelpBankForm } from './pages/HelpBank'
import { AdminHelpBank } from './pages/AdminHelpBank'
import { SundaySchool, SundaySchoolLesson } from './pages/SundaySchool'
import { MemberSundaySchool, MemberSundaySchoolQuiz } from './pages/MemberSundaySchool'
import { AdminSundaySchool } from './pages/AdminSundaySchool'
import { AdminAccess } from './pages/AdminAccess'
import { AdminSettings } from './pages/AdminSettings'
import { AdminOverview, AdminMembers } from './pages/AdminDashboard'
import { AdminAnnouncements, AdminEvents, AdminGroups } from './pages/AdminDirectories'
import { EventDetail } from './pages/EventDetail'
import { Media } from './pages/Media'
import { Care } from './pages/Care'
import { About } from './pages/About'
import { Recording } from './pages/Recording'
import { ContentProvider } from './content/ContentContext'
import { MemberGiving, MemberGroups } from './pages/Portal'
import { StudioRoute } from './studio/StudioRoute'
import { AuthProvider } from './auth/AuthContext'
import { FellowshipDetail, FellowshipDirectory } from './pages/Fellowships'
import { AdminFellowshipManual, FellowshipManual, FellowshipManualLesson } from './pages/FellowshipManual'
import { AdminNewsletter, Newsletter, NewsletterTokenAction } from './pages/Newsletter'

export default function App() {
  return (
    <AuthProvider><ContentProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route index element={<Home />} />
            <Route path="groups" element={<Groups />} />
            <Route path="groups/:slug" element={<GroupDetail />} />
            <Route path="fellowships" element={<FellowshipDirectory />} />
            <Route path="fellowships/:id" element={<FellowshipDetail />} />
            <Route path="fellowship-manual" element={<FellowshipManual key="fellowship" />} />
            <Route path="fellowship-manual/:lessonId" element={<FellowshipManualLesson key="fellowship" />} />
            <Route path="departments" element={<Groups kind="departments" />} />
            <Route path="departments/:slug" element={<GroupDetail kind="departments" />} />
            <Route path="posts/:id" element={<PostDetail />} />
            <Route path="visit" element={<Visit />} />
            <Route path="about" element={<About />} />
            <Route path="live" element={<WatchLive />} />
            <Route path="events" element={<Events />} />
            <Route path="events/:id" element={<EventDetail />} />
            <Route path="messages" element={<Media />} />
            <Route path="messages/recordings/:id" element={<Recording />} />
            <Route path="care" element={<Care />} />
            <Route path="gallery" element={<Gallery />} />
            <Route path="pastors" element={<Pastors />} />
            <Route path="prayer" element={<PrayerRequest />} />
            <Route path="testimony" element={<Testimony />} />
            <Route path="give" element={<Give />} />
            <Route path="resources" element={<Resources />} />
            <Route path="newsletter" element={<Newsletter />} />
            <Route path="newsletter/confirm" element={<NewsletterTokenAction key="confirm" action="confirm" />} />
            <Route path="newsletter/unsubscribe" element={<NewsletterTokenAction key="unsubscribe" action="unsubscribe" />} />
            <Route path="sunday-school" element={<SundaySchool />} />
            <Route path="sunday-school/manual" element={<FellowshipManual key="school" kind="sunday-school" />} />
            <Route path="sunday-school/manual/:lessonId" element={<FellowshipManualLesson key="school" kind="sunday-school" />} />
            <Route path="sunday-school/:lessonId" element={<SundaySchoolLesson />} />
            <Route path="pastors-desk" element={<Editorial kind="pastorDesk" />} />
            <Route path="pastors-desk/:id" element={<EditorialDetail kind="pastorDesk" />} />
            <Route path="devotionals" element={<Editorial kind="devotionals" />} />
            <Route path="devotionals/:id" element={<EditorialDetail kind="devotionals" />} />
          </Route>
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<SignUp />} />
          <Route path="forgot-password" element={<PasswordRecovery />} />
          <Route path="studio/*" element={<StudioRoute />} />
          <Route path="admin/login" element={<Navigate to="/login" replace />} />
          <Route path="portal" element={<PortalLayout />}>
            <Route index element={<MemberWall />} />
            <Route path="groups" element={<MemberGroups />} />
            <Route path="groups/:slug" element={<GroupWall />} />
            <Route path="members/:memberId" element={<PersonWall />} />
            <Route path="people" element={<People />} />
            <Route path="profile" element={<ProfileSetup />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="help-bank" element={<HelpBank />} />
            <Route path="help-bank/activity" element={<HelpBankActivity />} />
            <Route path="help-bank/offer" element={<HelpBankForm kind="offer" />} />
            <Route path="help-bank/request" element={<HelpBankForm kind="request" />} />
            <Route path="giving" element={<MemberGiving />} />
            <Route path="sunday-school" element={<MemberSundaySchool />} />
            <Route path="sunday-school/:lessonId" element={<MemberSundaySchoolQuiz />} />
          </Route>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="members" element={<AdminMembers />} />
            <Route path="groups" element={<AdminGroups />} />
            <Route path="departments" element={<AdminGroups kind="departments" />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="prayer" element={<PrayerWall />} />
            <Route path="help-bank" element={<AdminHelpBank />} />
            <Route path="content" element={<AdminContent key="content" />} />
            <Route path="media" element={<AdminContent key="media" initialSection="recordings" />} />
            <Route path="announcements" element={<AdminAnnouncements />} />
            <Route path="newsletter" element={<AdminNewsletter />} />
            <Route path="livestream" element={<AdminLivestream />} />
            <Route path="sunday-school" element={<AdminSundaySchool />} />
            <Route path="sunday-school/manual" element={<AdminFellowshipManual key="school" kind="sunday-school" />} />
            <Route path="fellowship-manual" element={<AdminFellowshipManual key="fellowship" />} />
            <Route path="access" element={<AdminAccess />} />
            <Route path="settings" element={<AdminSettings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ContentProvider></AuthProvider>
  )
}
