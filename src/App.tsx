import { useState } from 'react'
import { Toaster } from 'sonner'
import { createBrowserRouter, createRoutesFromElements, Link, Navigate, Route, RouterProvider, Routes } from 'react-router-dom'
import { SiteLayout } from './components/SiteLayout'
import { PortalLayout } from './components/PortalLayout'
import { AdminLayout } from './components/AdminLayout'
import { Home } from './pages/Home'
import { GroupDetail, Groups } from './pages/Groups'
import { Login } from './pages/Login'
import { SignUp } from './pages/SignUp'
import { PasswordRecovery } from './pages/PasswordRecovery'
import { Notifications } from './pages/Notifications'
import { PostDetail } from './pages/PostDetail'
import { AnnouncementDetail, Visit, Events, Gallery, Pastors } from './pages/ChurchPages'
import { Testimony, Give, Resources } from './pages/Connect'
import { PrayerRequest } from './pages/Prayer'
import { Editorial, EditorialDetail } from './pages/Editorial'
import { WatchLive } from './pages/WatchLive'
import { People } from './pages/People'
import { ProfileSetup } from './pages/ProfileSetup'
import { AdminOverview, AdminMembers } from './pages/AdminDashboard'
import { AdminAnnouncements, AdminEvents } from './pages/AdminDirectories'
import { EventDetail } from './pages/EventDetail'
import { Media } from './pages/Media'
import { Care } from './pages/Care'
import { Counselling, CounsellingStaff } from './pages/Counselling'
import { About } from './pages/About'
import { Recording } from './pages/Recording'
import { ContentProvider } from './content/ContentContext'
import { StudioRoute } from './studio/StudioRoute'
import { AuthProvider } from './auth/AuthContext'
import { RequireAuth } from './auth/RequireAuth'
import { FellowshipDetail, FellowshipDirectory } from './pages/Fellowships'
import { AdminFellowshipManual, FellowshipManual, FellowshipManualLesson } from './pages/FellowshipManual'
import { AdminNewsletter, Newsletter, NewsletterTokenAction } from './pages/Newsletter'
import { AdminTestimonies, SubmitTestimony } from './pages/Testimonies'
import { FeedbackStaff, RecognitionDetail, RecognitionFeedback } from './pages/RecognitionFeedback'
import { AdminEmailSettings } from './pages/AdminEmailSettings'
import { AdminLivestream } from './pages/AdminLivestream'
import { AdminDepartments } from './pages/AdminDepartments'
import { AdminGroups } from './pages/AdminGroups'
import { MemberFeed } from './pages/MemberFeed'
import { MyCommunity } from './pages/MyCommunity'
import { AdminAccess } from './pages/AdminAccess'
import { AdminAudit } from './pages/AdminAudit'
import { ConfirmationProvider } from './components/Confirmation'

export default function App() {
  const [router] = useState(() => createBrowserRouter(createRoutesFromElements(routeElements())))
  return (
    <AuthProvider><ContentProvider><ConfirmationProvider>
      <RouterProvider router={router} /><Toaster position="bottom-right" />
    </ConfirmationProvider></ContentProvider></AuthProvider>
  )
}

export function AppRoutes() {
  return <ConfirmationProvider><Routes>{routeElements()}</Routes></ConfirmationProvider>
}

function routeElements() {
  return <>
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
            <Route path="announcements/:id" element={<AnnouncementDetail />} />
            <Route path="messages" element={<Media />} />
            <Route path="messages/recordings/:id" element={<Recording />} />
            <Route path="care" element={<Care />} />
            <Route path="counselling" element={<Counselling />} />
            <Route path="gallery" element={<Gallery />} />
            <Route path="pastors" element={<Pastors />} />
            <Route path="prayer" element={<PrayerRequest />} />
            <Route path="testimony" element={<Testimony />} />
            <Route path="recognition-feedback" element={<RecognitionFeedback />} />
            <Route path="recognitions/:id" element={<RecognitionDetail />} />
            <Route path="give" element={<Give />} />
            <Route path="resources" element={<Resources />} />
            <Route path="newsletter" element={<Newsletter />} />
            <Route path="newsletter/confirm" element={<NewsletterTokenAction key="confirm" action="confirm" />} />
            <Route path="newsletter/unsubscribe" element={<NewsletterTokenAction key="unsubscribe" action="unsubscribe" />} />
            <Route path="sunday-school" element={<Navigate to="/sunday-school/manual" replace />} />
            <Route path="sunday-school/manual" element={<FellowshipManual key="school" kind="sunday-school" />} />
            <Route path="sunday-school/manual/:lessonId" element={<FellowshipManualLesson key="school" kind="sunday-school" />} />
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
          <Route path="portal" element={<RequireAuth><PortalLayout /></RequireAuth>}>
            <Route index element={<MemberFeed />} />
            <Route path="people" element={<People />} />
            <Route path="community" element={<MyCommunity />} />
            <Route path="profile" element={<ProfileSetup />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="counselling" element={<CounsellingStaff />} />
            <Route path="feedback" element={<FeedbackStaff />} />
            <Route path="testimony" element={<SubmitTestimony />} />
            <Route path="groups" element={<Groups />} />
            <Route path="groups/:slug" element={<GroupDetail />} />
            <Route path="departments" element={<Groups kind="departments" />} />
            <Route path="departments/:slug" element={<GroupDetail kind="departments" />} />
            <Route path="fellowships" element={<FellowshipDirectory />} />
            <Route path="fellowships/:id" element={<FellowshipDetail />} />
            <Route path="events" element={<Events />} />
            <Route path="events/:id" element={<EventDetail />} />
            <Route path="announcements/:id" element={<AnnouncementDetail />} />
            <Route path="newsletter" element={<Newsletter />} />
            <Route path="pastors-desk" element={<Editorial kind="pastorDesk" />} />
            <Route path="pastors-desk/:id" element={<EditorialDetail kind="pastorDesk" />} />
            <Route path="fellowship-manual" element={<FellowshipManual key="fellowship" />} />
            <Route path="fellowship-manual/:lessonId" element={<FellowshipManualLesson key="fellowship" />} />
            <Route path="sunday-school/manual" element={<FellowshipManual key="school" kind="sunday-school" />} />
            <Route path="sunday-school/manual/:lessonId" element={<FellowshipManualLesson key="school" kind="sunday-school" />} />
            <Route path="care/counselling" element={<Counselling />} />
            <Route path="recognition-feedback" element={<RecognitionFeedback />} />
            <Route path="recognitions/:id" element={<RecognitionDetail />} />
          </Route>
          <Route path="admin" element={<RequireAuth admin><AdminLayout /></RequireAuth>}>
            <Route index element={<AdminOverview />} />
            <Route path="members" element={<AdminMembers />} />
            <Route path="events" element={<AdminEvents />} />
            <Route path="departments" element={<AdminDepartments />} />
            <Route path="groups" element={<AdminGroups />} />
            <Route path="access" element={<AdminAccess />} />
            <Route path="audit" element={<AdminAudit />} />
            <Route path="announcements" element={<AdminAnnouncements />} />
            <Route path="email-settings" element={<AdminEmailSettings />} />
            <Route path="livestream" element={<AdminLivestream />} />
            <Route path="newsletter" element={<AdminNewsletter />} />
            <Route path="testimonies" element={<AdminTestimonies />} />
            <Route path="sunday-school/manual" element={<AdminFellowshipManual key="school" kind="sunday-school" />} />
            <Route path="fellowship-manual" element={<AdminFellowshipManual key="fellowship" />} />
          </Route>
          <Route path="*" element={<main className="section page-top"><h1>Page not found</h1><p>This page is not available.</p><Link className="link" to="/">Return to the website</Link></main>} />
        </>
}
