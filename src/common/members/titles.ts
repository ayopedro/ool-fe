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

/** "Deacon David" for members who asked to be addressed by their title, else "David". */
export function greetingName(member: {
  firstName: string;
  title?: string | null;
  addressByTitle?: boolean;
}) {
  return member.addressByTitle && member.title
    ? `${member.title} ${member.firstName}`
    : member.firstName;
}
