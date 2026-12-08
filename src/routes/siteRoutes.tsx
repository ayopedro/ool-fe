import { Navigate, Route } from 'react-router-dom';
import { About } from '../site/pages/About';
import { AnnouncementDetail } from '../site/pages/AnnouncementDetail';
import { AskQuestion } from '../questions/pages/AskQuestion';
import { Bulletins } from '../bulletins/pages/Bulletins';
import { Calendar } from '../calendar/pages/Calendar';
import { Care } from '../site/pages/Care';
import { Counselling } from '../counselling/pages/Counselling';
import { Csr } from '../site/pages/Csr';
import { Editorial, EditorialDetail } from '../site/pages/Editorial';
import { EmailUnsubscribe } from '../notifications/pages/EmailUnsubscribe';
import { EventDetail } from '../calendar/pages/EventDetail';
import { Events } from '../site/pages/Events';
import { FellowshipDetail } from '../fellowships/pages/FellowshipDetail';
import { FellowshipDirectory } from '../fellowships/pages/Fellowships';
import { FellowshipManual } from '../fellowships/pages/FellowshipManual';
import { FellowshipManualLesson } from '../fellowships/pages/FellowshipManualLesson';
import { Gallery } from '../site/pages/Gallery';
import { Give } from '../site/pages/Give';
import { GroupDetail } from '../groups/pages/GroupDetail';
import { Groups } from '../groups/pages/Groups';
import { HelpBank } from '../help-bank/pages/HelpBank';
import { HelpBankActivity } from '../help-bank/pages/HelpBankActivity';
import { HelpBankOfferForm } from '../help-bank/pages/HelpBankOfferForm';
import { HelpBankRequestForm } from '../help-bank/pages/HelpBankRequestForm';
import { Home } from '../site/pages/Home';
import { Media } from '../site/pages/Media';
import { NewHere } from '../site/pages/NewHere';
import { Newsletter } from '../newsletter/pages/Newsletter';
import { NewsletterTokenAction } from '../newsletter/pages/NewsletterTokenAction';
import { Pastors } from '../site/pages/Pastors';
import { PostDetail } from '../site/pages/PostDetail';
import { PrayerRequest } from '../prayer/pages/Prayer';
import { Privacy } from '../site/pages/Privacy';
import { PublicFeedback } from '../recognition-feedback/pages/PublicFeedback';
import { QuizPage } from '../quizzes/pages/QuizPage';
import { Recording } from '../site/pages/Recording';
import { RequireAuth } from '../auth/components/RequireAuth';
import { Resources } from '../site/pages/Resources';
import { SiteLayout } from '../layouts/SiteLayout';
import { Terms } from '../site/pages/Terms';
import { Testimony } from '../site/pages/Testimony';
import { Visit } from '../site/pages/Visit';
import { WatchLive } from '../site/pages/WatchLive';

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
  );
}
