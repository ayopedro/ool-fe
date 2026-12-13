import { useState } from 'react';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import { AdminPageHeader } from '../../layouts/AdminPageHeader';
import { Loading } from '../../../common/components/Loading';
import { errorMessage } from '../../../common/lib/errors';
import '../../dashboard/pages/AdminDashboard.css';
import '../../../common/quizzes/components/Quiz.css';
import { QuizAdminItem } from '../components/QuizAdminItem';
import { QuizEditor } from '../components/QuizEditor';
import { ResultsModal } from '../components/ResultsModal';
import { useAdminQuizzes } from '../../../common/quizzes/queries';

/** Quizzes to share by link, e.g. for a Sunday school quiz day. */
export function AdminQuizzes() {
  const { user, loading } = useAuth();
  const allowed = hasAdminScope(user, 'quizzes:manage');
  const { data: quizzes, error, reload } = useAdminQuizzes(allowed);
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  async function act(id: string, run: () => Promise<unknown>, done: string) {
    if (busy) return;
    setBusy(id);
    try {
      await run();
      toast.success(done);
      reload();
    } catch (failure) {
      toast.error(errorMessage(failure, 'That didn’t work.'));
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="admin-page">
      <AdminPageHeader
        eyebrow="Content"
        title="Quizzes"
        description="Make a multiple-choice quiz and share its link. Members start straight away; anyone else gives their name and email. Everyone gets one go and sees their score and the answers when they hand in."
        actions={
          allowed ? (
            <button className="btn btn-small" type="button" onClick={() => setEditing('new')}>
              <Plus size={16} aria-hidden="true" />
              New quiz
            </button>
          ) : undefined
        }
      />
      {loading ? (
        <Loading>Checking your access…</Loading>
      ) : !allowed ? (
        <p role="alert">The quizzes:manage permission is required.</p>
      ) : error ? (
        <p role="alert">
          {error}{' '}
          <button className="admin-outline-button" type="button" onClick={reload}>
            Try again
          </button>
        </p>
      ) : !quizzes ? (
        <Loading>Loading quizzes…</Loading>
      ) : quizzes.length === 0 ? (
        <div className="admin-panel admin-empty">
          No quizzes yet. Make one for your next quiz day.
        </div>
      ) : (
        <div className="quiz-admin-list">
          {quizzes.map((quiz) => (
            <QuizAdminItem
              key={quiz.id}
              quiz={quiz}
              busy={Boolean(busy)}
              act={act}
              onResults={setViewing}
              onEdit={setEditing}
            />
          ))}
        </div>
      )}
      {editing && (
        <QuizEditor
          id={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}
      {viewing && <ResultsModal id={viewing} onClose={() => setViewing(null)} />}
    </div>
  );
}
