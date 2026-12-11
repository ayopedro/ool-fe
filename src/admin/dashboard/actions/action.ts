import type { LucideIcon } from 'lucide-react';
import type { Mark } from '../activityActions.ts';

export type ActionWording = { named: string; unnamed: string; icon: LucideIcon; mark: Mark };

/**
 * How one recorded action reads: what was done to the thing named, the subject's icon, a small
 * badge for the kind of change, and what it says when there's no name (the same unless given).
 */
export function action(
  named: string,
  icon: LucideIcon,
  mark: Mark,
  unnamed = named,
): ActionWording {
  return { named, unnamed, icon, mark };
}
