import { Link, NavLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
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
  HandCoins,
  HandHeart,
  Home,
  House,
  MessageCircleQuestion,
  MessageSquareHeart,
  Newspaper,
  PartyPopper,
  UsersRound,
} from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import { hasAdminScope } from '../../auth/permissions';
import { getPrayerAccess } from '../../prayer/api/prayer';
import { getQuestionAccess } from '../../questions/api/questions';

type Props = { open: boolean; onNavigate: () => void };

const community = [
  { to: '/portal/groups', icon: UsersRound, label: 'Groups' },
  { to: '/portal/departments', icon: Building2, label: 'Departments' },
  { to: '/portal/fellowships', icon: Home, label: 'House fellowships' },
  { to: '/portal/celebrations', icon: PartyPopper, label: 'Celebrations' },
  { to: '/portal/bible', icon: BookOpenText, label: 'Bible' },
  { to: '/portal/trivia', icon: BookOpenCheck, label: 'Bible trivia' },
];

/** The portal's sidebar links. Each staff link stays hidden when access can't be checked. */
export function PortalNavigation({ open, onNavigate }: Props) {
  const { user, loading } = useAuth();
  const userId = loading ? undefined : user?.id;
  const prayerAccess = useQuery({
    queryKey: ['prayer', 'access', userId],
    queryFn: getPrayerAccess,
    enabled: Boolean(userId),
  }).data;
  const answersQuestions = Boolean(
    useQuery({
      queryKey: ['question-bank', 'access', userId],
      queryFn: getQuestionAccess,
      enabled: Boolean(userId),
    }).data?.audiences.length,
  );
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
          <NavLink to="/portal" end onClick={onNavigate}>
            <House size={19} aria-hidden="true" />
            My feed
          </NavLink>
          <NavLink to="/portal/calendar" onClick={onNavigate}>
            <CalendarDays size={19} aria-hidden="true" />
            Calendar
          </NavLink>
          {(user.role === 'member' || user.role === 'worker' || user.role === 'admin') && (
            <NavLink to="/portal/people" onClick={onNavigate}>
              <Contact size={19} aria-hidden="true" />
              People
            </NavLink>
          )}
          {community.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} onClick={onNavigate}>
              <Icon size={19} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
          <p>Care &amp; sharing</p>
          <NavLink to="/portal/testimony" onClick={onNavigate}>
            <MessageSquareHeart size={19} aria-hidden="true" />
            Share a testimony
          </NavLink>
          <NavLink to="/portal/recognition-feedback" onClick={onNavigate}>
            <Award size={19} aria-hidden="true" />
            Recognition &amp; feedback
          </NavLink>
          {prayerAccess?.canView && (
            <NavLink to="/portal/prayer-wall" onClick={onNavigate}>
              <HandHeart size={19} aria-hidden="true" />
              Prayer wall
            </NavLink>
          )}
          <NavLink to="/portal/ask" onClick={onNavigate}>
            <MessageCircleQuestion size={19} aria-hidden="true" />
            Ask a question
          </NavLink>
          <NavLink to="/portal/give" onClick={onNavigate}>
            <Gift size={19} aria-hidden="true" />
            Give offering
          </NavLink>
          <NavLink to="/portal/help-bank" onClick={onNavigate}>
            <HandCoins size={19} aria-hidden="true" />
            Help Bank
          </NavLink>
          <Link to="/bulletins" onClick={onNavigate}>
            <Newspaper size={19} aria-hidden="true" />
            Sunday bulletins
          </Link>
          <p>Account</p>
          <NavLink to="/portal/notifications" onClick={onNavigate}>
            <Bell size={19} aria-hidden="true" />
            Notifications
          </NavLink>
          <NavLink to="/portal/profile" onClick={onNavigate}>
            <CircleUserRound size={19} aria-hidden="true" />
            Profile &amp; settings
          </NavLink>
        </>
      )}
      {!loading && (counselling || feedback || answersQuestions) && <p>Staff</p>}
      {!loading && answersQuestions && (
        <NavLink to="/portal/question-bank" onClick={onNavigate}>
          Question bank
        </NavLink>
      )}
      {!loading && counselling && (
        <NavLink to="/portal/counselling" onClick={onNavigate}>
          Counselling requests
        </NavLink>
      )}
      {!loading && feedback && (
        <NavLink to="/portal/feedback" onClick={onNavigate}>
          Private feedback
        </NavLink>
      )}
      <Link className="member-website-link" to="/" onClick={onNavigate}>
        Visit the website →
      </Link>
    </nav>
  );
}
