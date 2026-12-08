export type AdminAction = 'view' | 'create' | 'edit' | 'delete';

export const adminActions: AdminAction[] = ['view', 'create', 'edit', 'delete'];
export const adminModules = [
  'Overview',
  'Sunday School',
  'Content',
  'Media',
  'Announcements',
  'Events',
  'Groups',
  'Departments',
  'Members',
  'Membership insights',
  'Prayer wall',
  'Help Bank',
  'Help requests',
  'Livestream',
  'Access management',
];

export const sampleRoles: {
  name: string;
  description: string;
  permissions: Record<string, AdminAction[]>;
}[] = [
  {
    name: 'Sunday School coordinator',
    description: 'Example access to lessons and quizzes.',
    permissions: {
      'Sunday School': ['view', 'create', 'edit'],
      Content: ['view'],
      Events: ['view'],
    },
  },
  {
    name: 'Content editor',
    description: 'Example access to website content and events.',
    permissions: {
      Content: ['view', 'create', 'edit'],
      Events: ['view', 'create', 'edit'],
    },
  },
  {
    name: 'Group coordinator',
    description: 'Example access to fellowship group information.',
    permissions: { Groups: ['view', 'create', 'edit'], Events: ['view'] },
  },
  {
    name: 'Membership coordinator',
    description: 'Example access to member records and membership insights.',
    permissions: {
      Members: ['view', 'create', 'edit'],
      'Membership insights': ['view'],
    },
  },
  {
    name: 'Help Bank administrator',
    description: 'Example access to offers and requests.',
    permissions: {
      'Help Bank': ['view', 'create', 'edit'],
      'Help requests': ['view', 'edit'],
    },
  },
  {
    name: 'Pastor',
    description: 'Example access to Help Bank requests.',
    permissions: { 'Help requests': ['view'] },
  },
];
