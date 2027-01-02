import { AdminDeclarations } from './declarations/pages/AdminDeclarations';
import { Navigate, Route } from 'react-router-dom';
import { AdminAccess } from './access/pages/AdminAccess';
import { AdminAnnouncements, AdminEvents } from './dashboard/pages/AdminDirectories';
import { AdminAudit } from './dashboard/pages/AdminAudit';
import { AdminBulletins } from './bulletins/pages/AdminBulletins';
import { AdminChurchSettings } from './settings/pages/AdminChurchSettings';
import { AdminDepartments } from './departments/pages/AdminDepartments';
import { AdminDevotionals } from './devotionals/pages/AdminDevotionals';
import { AdminEmailSettings } from './dashboard/pages/AdminEmailSettings';
import { AdminFellowshipManual } from './fellowships/pages/AdminFellowshipManual';
import { AdminFellowships } from './fellowships/pages/AdminFellowships';
import { AdminGroups } from './groups/pages/AdminGroups';
import { AdminHelpBank } from './help-bank/pages/AdminHelpBank';
import { AdminHomepage } from './content/pages/AdminHomepage';
import { AdminLayout } from './layouts/AdminLayout';
import { AdminLivestream } from './content/pages/AdminLivestream';
import { AdminMembers, AdminOverview } from './dashboard/pages/AdminDashboard';
import { AdminNewMembers } from './newcomers/pages/AdminNewMembers';
import { AdminFamilies } from './children/pages/AdminFamilies';
import { AdminNewsletter } from './newsletter/pages/AdminNewsletter';
import { AdminQuizzes } from './quizzes/pages/AdminQuizzes';
import { AdminReports } from './safety/pages/AdminReports';
import { AdminTestimonies } from './testimonies/pages/AdminTestimonies';
import { AdminTrivia } from './trivia/pages/AdminTrivia';
import { QuestionBank } from '../common/questions/pages/QuestionBank';
import { RequireAuth } from '../common/auth/components/RequireAuth';

/** The admin workspace. */
export function adminRoutes() {
  return (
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
      <Route path="families" element={<AdminFamilies />} />
      <Route path="children" element={<Navigate to="/admin/families" replace />} />
      <Route path="reports" element={<AdminReports />} />
      <Route path="church-settings" element={<AdminChurchSettings />} />
      <Route path="groups" element={<AdminGroups />} />
      <Route path="access" element={<AdminAccess />} />
      <Route path="audit" element={<AdminAudit />} />
      <Route path="announcements" element={<AdminAnnouncements />} />
      <Route path="email-settings" element={<AdminEmailSettings />} />
      <Route path="livestream" element={<AdminLivestream />} />
      <Route path="homepage" element={<AdminHomepage />} />
      <Route path="declarations" element={<AdminDeclarations />} />
      <Route path="help-bank" element={<AdminHelpBank />} />
      <Route path="newsletter" element={<AdminNewsletter />} />
      <Route path="bulletins" element={<AdminBulletins />} />
      <Route path="devotionals" element={<AdminDevotionals />} />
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
  );
}
