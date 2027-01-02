/** Offered on the profile; members can type any title of their own. */
export const TITLE_SUGGESTIONS = [
  'Mr',
  'Mrs',
  'Miss',
  'Ms',
  'Dr',
  'Prof',
  'Pastor',
  'Deacon',
  'Deaconess',
  'Elder',
  'Evangelist',
  'Minister',
];

/** The same rule as the server: letters first, then letters, spaces, dots, apostrophes, hyphens. */
export const TITLE_PATTERN = /^[\p{L}][\p{L} .'’-]{0,29}$/u;
