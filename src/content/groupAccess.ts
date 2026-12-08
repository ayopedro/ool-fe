export const groupAccess = {
  open: {
    label: 'Open group',
    description: 'Anyone in the church family can join. Sign in and choose “Join group”.',
  },
  closed: {
    label: 'Closed group',
    description: 'Ask to join and a group leader will approve your request.',
  },
  'information-only': {
    label: 'Information only',
    description:
      'This is a ministry rather than a membership group. Contact the church to learn more.',
  },
} as const;

export function getGroupAccess(value: string) {
  if (value === 'open' || value === 'closed' || value === 'information-only')
    return groupAccess[value];
  return undefined;
}

/** How joining works. Groups saved without a type take requests, as the API treats them. */
export function joinMode(value: string | undefined): 'open' | 'request' | 'none' {
  if (value === 'open') return 'open';
  if (value === 'information-only') return 'none';
  return 'request';
}
