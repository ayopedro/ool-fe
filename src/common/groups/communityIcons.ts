import { Building2, House, UsersRound, type LucideIcon } from 'lucide-react';

/**
 * One icon per kind of community, so a page of groups reads as one set; the colour behind it
 * (the hue chosen in admin, or one picked from the name) tells them apart.
 */
export const communityIcons = {
  groups: UsersRound,
  departments: Building2,
  fellowships: House,
} satisfies Record<string, LucideIcon>;
