import type { AdminMember } from './types';

export const statusLabels: Record<AdminMember['status'], string> = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  SUSPENDED: 'Suspended',
};
