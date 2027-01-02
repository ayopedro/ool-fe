import { Navigate, Route } from 'react-router-dom';
import { About } from './pages/About';
import { AnnouncementDetail } from './pages/AnnouncementDetail';
import { AskQuestion } from '../common/questions/pages/AskQuestion';
import { Bulletins } from './bulletins/pages/Bulletins';
import { Calendar } from '../common/calendar/pages/Calendar';
import { Care } from './pages/Care';
import { Connect } from './connect/Connect';
import { Counselling } from './counselling/pages/Counselling';
import { Csr } from './pages/Csr';
import { DevotionalDay } from './devotionals/pages/DevotionalDay';
import { Editorial, EditorialDetail } from './pages/Editorial';
import { EmailUnsubscribe } from './notifications/pages/EmailUnsubscribe';
import { EventDetail } from './calendar/pages/EventDetail';
import { Events } from './pages/Events';
import { FellowshipDetail } from '../common/fellowships/pages/FellowshipDetail';
import { FellowshipDirectory } from '../common/fellowships/pages/Fellowships';
import { FellowshipManual } from './fellowships/pages/FellowshipManual';
import { FellowshipManualLesson } from './fellowships/pages/FellowshipManualLesson';
import { Gallery } from './pages/Gallery';
import { Give } from '../common/site/pages/Give';
import { GroupDetail } from '../common/groups/pages/GroupDetail';
import { Groups } from '../common/groups/pages/Groups';
import { HelpBank } from '../common/help-bank/pages/HelpBank';
import { HelpBankActivity } from '../common/help-bank/pages/HelpBankActivity';
import { HelpBankOfferForm } from '../common/help-bank/pages/HelpBankOfferForm';
import { HelpBankRequestForm } from '../common/help-bank/pages/HelpBankRequestForm';
import { Home } from './pages/Home';
import { Media } from './pages/Media';
import { HymnReader } from './hymns/pages/HymnReader';
import { Hymns } from './hymns/pages/Hymns';
import { NewHere } from './pages/NewHere';
import { Newsletter } from './newsletter/pages/Newsletter';
import { NewsletterTokenAction } from './newsletter/pages/NewsletterTokenAction';
import { Pastors } from './pages/Pastors';
import { PostDetail } from './pages/PostDetail';
import { PrayerRequest } from './prayer/pages/Prayer';
import { Privacy } from './pages/Privacy';
import { PublicFeedback } from './recognition-feedback/pages/PublicFeedback';
import { QuizPage } from './quizzes/pages/QuizPage';
import { Recording } from './pages/Recording';
import { RequireAuth } from '../common/auth/components/RequireAuth';
import { Declarations } from './pages/Declarations';
import { SiteLayout } from './layouts/SiteLayout';
import { Terms } from './pages/Terms';
import { Testimony } from './pages/Testimony';
import { Visit } from './pages/Visit';
import { WatchLive } from './pages/WatchLive';

/** The public website. */
export function siteRoutes() {
  return (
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
      <Route path="connect" element={<Connect />} />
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
      <Route path="declarations" element={<Declarations />} />
      <Route path="resources" element={<Navigate to="/declarations" replace />} />
      <Route path="hymns" element={<Hymns />} />
      <Route path="hymns/:number" element={<HymnReader />} />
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
      <Route path="devotionals/open-heavens/:date" element={<DevotionalDay />} />
      <Route path="devotionals/:id" element={<EditorialDetail kind="devotionals" />} />
    </Route>
  );
}
