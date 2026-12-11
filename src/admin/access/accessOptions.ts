import type { AccountType, UserAccess, AccessRole } from './types';
import { type LucideIcon, UsersRound, HandHeart, ShieldCheck } from 'lucide-react';

export const ACCOUNT_TYPES: {
  type: AccountType;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    type: 'member',
    label: 'Members',
    description: 'Everyone with an Oasis Connect account.',
    icon: UsersRound,
  },
  {
    type: 'worker',
    label: 'Workers',
    description: 'Members who serve. They can join departments and private groups, and plan rotas.',
    icon: HandHeart,
  },
  {
    type: 'admin',
    label: 'Admins',
    description: 'Can open the church workspace, with the permissions of their roles.',
    icon: ShieldCheck,
  },
  {
    type: 'owner',
    label: 'Account owner',
    description: 'Has full administrative access. This account type cannot be assigned here.',
    icon: ShieldCheck,
  },
];

export const roleAccents = [
  ['#180d32', '#3c1076'],
  ['#2a1c6e', '#5a46b5'],
  ['#7a3d12', '#c27a22'],
  ['#0e3a52', '#2b7fa8'],
  ['#5b1f3c', '#b5376b'],
];

export function roleAccent(name: string) {
  let hash = 0;
  for (const character of name) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  return roleAccents[Math.abs(hash) % roleAccents.length];
}

export const accessRoles = (access: UserAccess): AccessRole[] =>
  (access.roles ?? [access.role]).filter(
    (item): item is AccessRole => item === 'member' || item === 'worker' || item === 'admin',
  );
