import type { AdminMember } from '../../common/members/types';

export const statusLabels: Record<AdminMember['status'], string> = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  SUSPENDED: 'Suspended',
};
