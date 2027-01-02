import { Link } from 'react-router-dom';
import { feedPostLink } from '../../feed/api/feed';
import type { Notification } from '../../../common/notifications/api/types';
import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import { FOLLOW_UP_DEPARTMENT_SLUG } from '../../../common/newcomers/api/newcomers';
import { useQuestionAccess } from '../../../common/questions/queries';

/** The link from a notification to what it is about, or nothing when there is nowhere to go. */
export function NotificationTarget({
  target,
  type,
  onOpen,
}: {
  target: Notification['target'];
  type?: Notification['type'];
  onOpen?: () => void;
}) {
  // Comments and mentions open the post itself, with its comments, on the feed.
  if (
    target.id &&
    (type === 'COMMENT' || type === 'MENTION') &&
    (target.kind === 'ANNOUNCEMENT' ||
      target.kind === 'RECOGNITION' ||
      target.kind === 'MEMBER_POST')
  ) {
    return (
      <Link onClick={onOpen} to={feedPostLink(target.kind, target.id)}>
        View post →
      </Link>
    );
  }
  if (target.kind === 'FELLOWSHIP_POST' && target.fellowshipId) {
    return (
      <Link onClick={onOpen} to={`/fellowships/${encodeURIComponent(target.fellowshipId)}`}>
        Visit fellowship wall →
      </Link>
    );
  }
  if (!target.id) return null;
  if (target.kind === 'QUESTION')
    return type === 'QUESTION_ASKED' ? (
      <QuestionBankLink onOpen={onOpen} />
    ) : (
      <Link onClick={onOpen} to="/portal/ask">
        See the answer →
      </Link>
    );
  if (target.kind === 'EVENT')
    return (
      <Link onClick={onOpen} to={`/events/${encodeURIComponent(target.id)}`}>
        View event →
      </Link>
    );
  if (target.kind === 'ANNOUNCEMENT')
    return (
      <Link onClick={onOpen} to={`/announcements/${encodeURIComponent(target.id)}`}>
        View announcement →
      </Link>
    );
  if (target.kind === 'GROUP')
    return (
      <Link
        onClick={onOpen}
        to={`/portal/groups/${encodeURIComponent(target.id)}${type === 'MEMBERSHIP' ? '?tab=requests' : ''}`}
      >
        View group →
      </Link>
    );
  if (target.kind === 'FELLOWSHIP')
    return (
      <Link
        onClick={onOpen}
        to={`/portal/fellowships/${encodeURIComponent(target.id)}${
          // Hosting turns open the rota; a request to join opens the requests (the leader's).
          type === 'ROSTER' ? '?tab=rota' : type === 'MEMBERSHIP' ? '?tab=requests' : ''
        }`}
      >
        View fellowship →
      </Link>
    );
  if (target.kind === 'DEPARTMENT' || target.kind === 'DEPARTMENT_POST')
    return (
      <Link
        onClick={onOpen}
        to={`/portal/departments/${encodeURIComponent(target.id)}${
          type === 'MEMBERSHIP' && target.kind === 'DEPARTMENT' ? '?tab=requests' : ''
        }`}
      >
        {type === 'MEMBERSHIP' ? 'Open department →' : 'Open department wall →'}
      </Link>
    );
  if (target.kind === 'RECOGNITION')
    return (
      <Link onClick={onOpen} to={`/portal/recognitions/${encodeURIComponent(target.id)}`}>
        View recognition →
      </Link>
    );
  if (target.kind === 'MEMBER_POST')
    return (
      <Link onClick={onOpen} to={feedPostLink('MEMBER_POST', target.id)}>
        View post →
      </Link>
    );
  if (target.kind === 'SPOUSE')
    return (
      <Link onClick={onOpen} to="/portal/profile/settings#spouse">
        Open your profile →
      </Link>
    );
  if (target.kind === 'HELP_BANK')
    return (
      <Link onClick={onOpen} to="/portal/help-bank/activity">
        See your offers →
      </Link>
    );
  if (target.kind === 'REPORT')
    return (
      <Link onClick={onOpen} to="/admin/reports">
        Review →
      </Link>
    );
  if (target.kind === 'NEWCOMER') return <NewcomerLink id={target.id} onOpen={onOpen} />;
  return null;
}

/** The Sunday school answers on its department wall; the pastor's team in the question bank. */
function QuestionBankLink({ onOpen }: { onOpen?: () => void }) {
  const { user } = useAuth();
  const access = useQuestionAccess(user?.id).data;
  if (access?.sundaySchool && !access.audiences.includes('PASTOR'))
    return (
      <Link
        onClick={onOpen}
        to={`/portal/departments/${encodeURIComponent(access.sundaySchool.slug)}?tab=questions`}
      >
        Open the questions →
      </Link>
    );
  return (
    <Link onClick={onOpen} to="/portal/question-bank">
      Open the question bank →
    </Link>
  );
}

/** Admins open their list; the Follow-Up department opens it on their department page. */
function NewcomerLink({ id, onOpen }: { id: string; onOpen?: () => void }) {
  const { user } = useAuth();
  const open = encodeURIComponent(id);
  return (
    <Link
      onClick={onOpen}
      to={
        hasAdminScope(user, 'newcomers:manage')
          ? `/admin/new-members?open=${open}`
          : `/portal/departments/${FOLLOW_UP_DEPARTMENT_SLUG}?tab=new-members&open=${open}`
      }
    >
      Follow up →
    </Link>
  );
}
