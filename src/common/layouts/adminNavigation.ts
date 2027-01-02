import {
  Flag,
  BookOpen,
  BookOpenCheck,
  Building2,
  ListChecks,
  MessageCircleQuestion,
  Church,
  HandHeart,
  CalendarDays,
  ClipboardList,
  GraduationCap,
  House,
  LayoutDashboard,
  Mail,
  Megaphone,
  MessageSquareQuote,
  Newspaper,
  Radio,
  ScrollText,
  Settings,
  Sprout,
  ShieldCheck,
  UserPlus,
  Users,
  UsersRound,
  HeartHandshake,
} from 'lucide-react';
import type { AuthUser } from '../auth/api/auth';
import { canSeeAdminLink } from '../auth/navigationAccess';

export const workspaceLinks = [
  {
    to: '/admin',
    label: 'Overview',
    icon: LayoutDashboard,
    end: true,
    section: 'workspace',
  },
  { to: '/admin/members', label: 'Members', icon: Users, section: 'workspace' },
  {
    to: '/admin/new-members',
    label: 'New members',
    icon: UserPlus,
    section: 'workspace',
  },
  { to: '/admin/families', label: 'Families', icon: HeartHandshake, section: 'workspace' },
  { to: '/admin/reports', label: 'Reports', icon: Flag, section: 'workspace' },
  {
    to: '/admin/groups',
    label: 'Groups',
    icon: UsersRound,
    section: 'workspace',
  },
  {
    to: '/admin/departments',
    label: 'Departments',
    icon: Building2,
    section: 'workspace',
  },
  {
    to: '/admin/fellowships',
    label: 'House fellowships',
    icon: House,
    section: 'workspace',
  },
  {
    to: '/admin/help-bank',
    label: 'Help Bank',
    icon: HandHeart,
    section: 'workspace',
  },
  {
    to: '/admin/question-bank',
    label: 'Question bank',
    icon: MessageCircleQuestion,
    section: 'workspace',
  },
  {
    to: '/admin/access',
    label: 'Access and roles',
    icon: ShieldCheck,
    section: 'administration',
  },
  {
    to: '/admin/audit',
    label: 'Audit log',
    icon: ClipboardList,
    section: 'administration',
  },
  {
    to: '/admin/church-settings',
    label: 'Church settings',
    icon: Church,
    section: 'administration',
  },
  {
    to: '/admin/email-settings',
    label: 'Email settings',
    icon: Settings,
    section: 'administration',
  },
];

export const moduleLinks = [
  { to: '/admin/homepage', label: 'Homepage', icon: House },
  { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/admin/events', label: 'Events', icon: CalendarDays },
  { to: '/admin/bulletins', label: 'Sunday bulletins', icon: Newspaper },
  { to: '/admin/devotionals', label: 'Devotionals', icon: Sprout },
  { to: '/admin/declarations', label: 'Declarations', icon: ScrollText },
  { to: '/admin/livestream', label: 'Livestream', icon: Radio },
  { to: '/admin/newsletter', label: 'Newsletter', icon: Mail },
  { to: '/admin/testimonies', label: 'Testimonies', icon: MessageSquareQuote },
  {
    to: '/admin/sunday-school/manual',
    label: 'Sunday school manual',
    icon: GraduationCap,
  },
  {
    to: '/admin/fellowship-manual',
    label: 'Fellowship manual',
    icon: BookOpen,
  },
  { to: '/admin/trivia', label: 'Bible trivia', icon: BookOpenCheck },
  { to: '/admin/quizzes', label: 'Quizzes', icon: ListChecks },
];

export function adminLandingPath(user: AuthUser | null): string | undefined {
  return [...workspaceLinks, ...moduleLinks].find((link) => canSeeAdminLink(link.to, user))?.to;
}
