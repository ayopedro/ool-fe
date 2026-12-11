import type { GroupValues } from '../../common/groups/api/groups';
import { errorMessage } from '../../common/lib/errors';

export const empty: GroupValues = {
  name: '',
  tagline: '',
  description: '',
  leader: '',
  activities: '',
  image: '',
  audience: '',
  hue: '',
  access: 'open',
  allowRota: false,
  isPrivate: false,
  gender: '',
};

export const fields = [
  'name',
  'tagline',
  'description',
  'leader',
  'activities',
  'image',
  'audience',
  'hue',
  'access',
  'allowRota',
  'isPrivate',
  'gender',
] as const;

export const message = (error: unknown) =>
  errorMessage(error, 'Something went wrong. Please try again.');
