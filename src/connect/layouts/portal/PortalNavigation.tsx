import { Link, NavLink } from 'react-router-dom';
import {
  Award,
  Bell,
  BookOpenCheck,
  BookOpenText,
  Building2,
  CalendarDays,
  CircleUserRound,
  Contact,
  Gift,
  Globe,
  HandCoins,
  HandHeart,
  HeartHandshake,
  Home,
  House,
  Library,
  LockKeyhole,
  MessageCircleQuestion,
  MessageSquareHeart,
  Newspaper,
  PartyPopper,
  UsersRound,
} from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { hasAdminScope } from '../../../common/auth/permissions';
import { useQuestionAccess } from '../../../common/questions/queries';
import { usePrayerAccess } from '../../prayer/queries';

type Props = {
  open: boolean;
  /** Showing only the icons: each link's name shows when hovered. */
  folded?: boolean;
  onNavigate: () => void;
};

const community = [
  { to: '/portal/groups', icon: UsersRound, label: 'Groups' },
  { to: '/portal/departments', icon: Building2, label: 'Departments' },
  { to: '/portal/fellowships', icon: Home, label: 'House fellowships' },
  { to: '/portal/celebrations', icon: PartyPopper, label: 'Celebrations' },
  { to: '/portal/bible', icon: BookOpenText, label: 'Bible' },
  { to: '/portal/trivia', icon: BookOpenCheck, label: 'Bible trivia' },
];

/** The portal's sidebar links. Each staff link stays hidden when access can't be checked. */
export function PortalNavigation({ open, folded = false, onNavigate }: Props) {
  const { user, loading } = useAuth();
  const userId = loading ? undefined : user?.id;
  const prayerAccess = usePrayerAccess(userId).data;
  // The Sunday school answers on its department wall; the bank here is for the pastor's.
  const answersQuestions = Boolean(useQuestionAccess(userId).data?.audiences.includes('PASTOR'));
  const counselling = hasAdminScope(user, 'counselling:read');
  const feedback = hasAdminScope(user, 'feedback:read');
  return (
    <nav
      id="member-navigation"
      className={`member-navigation${open ? ' is-open' : ''}`}
      aria-label="Oasis Connect"
    >
      {!loading && user && (
        <>
          <p>Community</p>
          <NavLink title={folded ? 'My feed' : undefined} to="/portal" end onClick={onNavigate}>
            <House size={19} aria-hidden="true" />
            <span className="member-nav-label">My feed</span>
          </NavLink>
          <NavLink
            title={folded ? 'Calendar' : undefined}
            to="/portal/calendar"
            onClick={onNavigate}
          >
            <CalendarDays size={19} aria-hidden="true" />
            <span className="member-nav-label">Calendar</span>
          </NavLink>
          {(user.role === 'member' || user.role === 'worker' || user.role === 'admin') && (
            <NavLink title={folded ? 'People' : undefined} to="/portal/people" onClick={onNavigate}>
              <Contact size={19} aria-hidden="true" />
              <span className="member-nav-label">People</span>
            </NavLink>
          )}
          {community.map(({ to, icon: Icon, label }) => (
            <NavLink title={folded ? label : undefined} key={to} to={to} onClick={onNavigate}>
              <Icon size={19} aria-hidden="true" />
              <span className="member-nav-label">{label}</span>
            </NavLink>
          ))}
          <p>Care &amp; sharing</p>
          <NavLink
            title={folded ? 'Share a testimony' : undefined}
            to="/portal/testimony"
            onClick={onNavigate}
          >
            <MessageSquareHeart size={19} aria-hidden="true" />
            <span className="member-nav-label">Share a testimony</span>
          </NavLink>
          <NavLink
            title={folded ? 'Recognition & feedback' : undefined}
            to="/portal/recognition-feedback"
            onClick={onNavigate}
          >
            <Award size={19} aria-hidden="true" />
            <span className="member-nav-label">Recognition &amp; feedback</span>
          </NavLink>
          {prayerAccess?.canView && (
            <NavLink
              title={folded ? 'Prayer wall' : undefined}
              to="/portal/prayer-wall"
              onClick={onNavigate}
            >
              <HandHeart size={19} aria-hidden="true" />
              <span className="member-nav-label">Prayer wall</span>
            </NavLink>
          )}
          <NavLink
            title={folded ? 'Ask a question' : undefined}
            to="/portal/ask"
            onClick={onNavigate}
          >
            <MessageCircleQuestion size={19} aria-hidden="true" />
            <span className="member-nav-label">Ask a question</span>
          </NavLink>
          <NavLink
            title={folded ? 'Give offering' : undefined}
            to="/portal/give"
            onClick={onNavigate}
          >
            <Gift size={19} aria-hidden="true" />
            <span className="member-nav-label">Give offering</span>
          </NavLink>
          <NavLink
            title={folded ? 'Help Bank' : undefined}
            to="/portal/help-bank"
            onClick={onNavigate}
          >
            <HandCoins size={19} aria-hidden="true" />
            <span className="member-nav-label">Help Bank</span>
          </NavLink>
          <Link
            title={folded ? 'Sunday bulletins' : undefined}
            to="/bulletins"
            onClick={onNavigate}
          >
            <Newspaper size={19} aria-hidden="true" />
            <span className="member-nav-label">Sunday bulletins</span>
          </Link>
          <p>Account</p>
          <NavLink
            title={folded ? 'Notifications' : undefined}
            to="/portal/notifications"
            onClick={onNavigate}
          >
            <Bell size={19} aria-hidden="true" />
            <span className="member-nav-label">Notifications</span>
          </NavLink>
          <NavLink
            title={folded ? 'Profile & settings' : undefined}
            to="/portal/profile"
            onClick={onNavigate}
          >
            <CircleUserRound size={19} aria-hidden="true" />
            <span className="member-nav-label">Profile &amp; settings</span>
          </NavLink>
        </>
      )}
      {!loading && (counselling || feedback || answersQuestions) && <p>Staff</p>}
      {!loading && answersQuestions && (
        <NavLink
          title={folded ? 'Question bank' : undefined}
          to="/portal/question-bank"
          onClick={onNavigate}
        >
          <Library size={19} aria-hidden="true" />
          <span className="member-nav-label">Question bank</span>
        </NavLink>
      )}
      {!loading && counselling && (
        <NavLink
          title={folded ? 'Counselling requests' : undefined}
          to="/portal/counselling"
          onClick={onNavigate}
        >
          <HeartHandshake size={19} aria-hidden="true" />
          <span className="member-nav-label">Counselling requests</span>
        </NavLink>
      )}
      {!loading && feedback && (
        <NavLink
          title={folded ? 'Private feedback' : undefined}
          to="/portal/feedback"
          onClick={onNavigate}
        >
          <LockKeyhole size={19} aria-hidden="true" />
          <span className="member-nav-label">Private feedback</span>
        </NavLink>
      )}
      <Link
        title={folded ? 'Visit the website' : undefined}
        className="member-website-link"
        to="/"
        onClick={onNavigate}
      >
        <Globe size={19} aria-hidden="true" />
        <span className="member-nav-label">Visit the website →</span>
      </Link>
    </nav>
  );
}
