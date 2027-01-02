/** The titles members choose from: the same list as the server's. */
export const MEMBER_TITLES = [
  'Mr',
  'Mrs',
  'Miss',
  'Ms',
  'Dr',
  'Prof',
  'Rev',
  'Pastor',
  'Deacon',
  'Deaconess',
  'Elder',
  'Evangelist',
  'Minister',
] as const;

export type MemberTitle = (typeof MEMBER_TITLES)[number];

/** A saved title, or '' for none (or one no longer on the list). */
export function titleValue(title: string | null | undefined): MemberTitle | '' {
  return MEMBER_TITLES.find((item) => item === title) ?? '';
}
