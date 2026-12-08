import type { Scope } from './scopes';

export type Profile = { id: string; name: string; description: string | null; scopes: Scope[] };

export type UserAccess = {
  id: string;
  role: string;
  roles?: string[];
  isSuperAdmin: boolean;
  permissionProfiles: { id: string; name: string }[];
};

export type AccountType = 'member' | 'worker' | 'admin' | 'owner';

export type AccountTypeCounts = Record<AccountType, number>;

export type AccountTypePage = {
  data: { id: string; name: string; email?: string; permissionProfiles: string[] }[];
  page: number;
  totalPages: number;
  total?: number;
};

export type AccessRole = 'member' | 'worker' | 'admin';
