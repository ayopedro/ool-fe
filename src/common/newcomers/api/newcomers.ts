import { apiRequest } from '../../auth/api/auth';
import { PAGE_SIZE } from '../../components/pageSize';
import { authenticatedRequest, optionalAuthRequest } from '../../auth/session';

export const INTERESTS = [
  { value: 'join-a-group', label: 'Joining a group' },
  { value: 'serve-in-a-department', label: 'Serving in a department' },
  { value: 'house-fellowship', label: 'A house fellowship near me' },
  { value: 'membership-class', label: 'Membership class' },
  { value: 'baptism', label: 'Baptism' },
  { value: 'prayer', label: 'Prayer' },
  { value: 'counselling', label: 'Counselling' },
  { value: 'meet-a-pastor', label: 'Meeting a pastor' },
] as const;
export const interestLabel = (value: string) =>
  INTERESTS.find((item) => item.value === value)?.label ?? value;

export const HEARD_FROM = [
  'A friend or family member',
  'Walked or drove past',
  'Online search',
  'Social media',
  'A church event',
  'Invited by a member',
  'Other',
];

export type NewcomerStatus = 'NEW' | 'CONTACTED' | 'VISITED' | 'JOINED' | 'NOT_INTERESTED';
export const STATUS_LABELS: Record<NewcomerStatus, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  VISITED: 'Visited',
  JOINED: 'Joined',
  NOT_INTERESTED: 'Not interested',
};

export type NewcomerDetails = {
  firstName: string;
  lastName: string;
  email?: string | null;
  phone?: string | null;
  area?: string | null;
  heardFrom?: string | null;
  interests?: string[];
  prayerRequest?: string | null;
  message?: string | null;
  wantsVisit?: boolean;
  createAccount?: boolean;
  /** They agreed to the church keeping their details, as the privacy policy explains. */
  consent?: boolean;
};

export type Newcomer = {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  area: string | null;
  interests: string[];
  wantsVisit: boolean;
  status: NewcomerStatus;
  source: 'website' | 'team';
  userId: string | null;
  invitedAt: string | null;
  createdAt: string;
  assignedTo: { id: string; name: string } | null;
  noteCount: number;
};
export type NewcomerDetail = Newcomer & {
  heardFrom: string | null;
  prayerRequest: string | null;
  message: string | null;
  notes: { id: string; authorName: string; body: string; createdAt: string }[];
  account?: 'invited' | 'existing' | null;
};
export type NewcomerPage = {
  data: Newcomer[];
  total: number;
  page: number;
  totalPages: number;
  statusCounts: Partial<Record<NewcomerStatus, number>>;
};

export function submitNewcomer(details: NewcomerDetails & { consent: boolean; website?: string }) {
  return optionalAuthRequest<{ status: 'received'; account?: 'invited' | 'existing' | null }>(
    'newcomers',
    'POST',
    details,
  );
}

export function listNewcomers(params: {
  status?: NewcomerStatus;
  search?: string;
  mine?: boolean;
  page?: number;
}) {
  const query = new URLSearchParams({
    page: String(params.page ?? 1),
    pageSize: String(PAGE_SIZE),
  });
  if (params.status) query.set('status', params.status);
  if (params.search) query.set('search', params.search);
  if (params.mine) query.set('mine', 'true');
  return authenticatedRequest<NewcomerPage>(`newcomers/admin?${query}`);
}

export const getNewcomer = (id: string) =>
  authenticatedRequest<NewcomerDetail>(`newcomers/admin/${encodeURIComponent(id)}`);
export const addNewcomer = (details: NewcomerDetails) =>
  authenticatedRequest<NewcomerDetail>('newcomers/admin', 'POST', details);
export const updateNewcomer = (
  id: string,
  patch: {
    status?: NewcomerStatus;
    assignedToUserId?: string | null;
    phone?: string | null;
    email?: string | null;
  },
) =>
  authenticatedRequest<NewcomerDetail>(`newcomers/admin/${encodeURIComponent(id)}`, 'PATCH', patch);
export const addNewcomerNote = (id: string, body: string) =>
  authenticatedRequest<NewcomerDetail>(`newcomers/admin/${encodeURIComponent(id)}/notes`, 'POST', {
    body,
  });
export const inviteNewcomer = (id: string) =>
  authenticatedRequest<NewcomerDetail>(`newcomers/admin/${encodeURIComponent(id)}/invite`, 'POST');
/** The department whose members follow up new members, as the Intercessors pray for requests. */
export const FOLLOW_UP_DEPARTMENT_SLUG = 'follow-up';
/** Whether I follow up new members: admins with the permission, and the Follow-Up department. */
export const getNewcomerAccess = () =>
  authenticatedRequest<{ canView: boolean }>('newcomers/access');
export const getFollowUpTeam = () =>
  authenticatedRequest<{ id: string; name: string }[]>('newcomers/admin/team');

export const describeInvite = (token: string) =>
  apiRequest<{ email: string; firstName: string | null }>(
    `auth/invites/${encodeURIComponent(token)}`,
  );
export const acceptInvite = (token: string, password: string) =>
  apiRequest<{ email: string }>(`auth/invites/${encodeURIComponent(token)}/accept`, {
    method: 'POST',
    body: { password },
  });

export type NewcomerInsights = {
  total: number;
  byStatus: Partial<Record<NewcomerStatus, number>>;
  contactedRate: number;
  joinedRate: number;
  withAccounts: number;
  waitingForVisit: number;
  fromWebsite: number;
  months: { month: string; arrived: number; joined: number }[];
  heardFrom: { label: string; count: number }[];
  interests: { interest: string; count: number }[];
};
export const getNewcomerInsights = () =>
  authenticatedRequest<NewcomerInsights>('newcomers/admin/insights');
