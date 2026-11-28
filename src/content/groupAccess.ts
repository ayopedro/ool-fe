export const groupAccess = {
  open: {
    label: 'Open group',
    description: 'Contact the church to learn how to join this group.',
  },
  closed: {
    label: 'Closed group',
    description: 'Being added to this group requires approval. Contact the church to learn more.',
  },
  'information-only': {
    label: 'Information only',
    description: 'Contact the church to learn more about this ministry.',
  },
} as const

export function getGroupAccess(value: string) {
  if (value === 'open' || value === 'closed' || value === 'information-only') return groupAccess[value]
  return undefined
}
