import { type LucideIcon, ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

/** One collapsible card on the profile page. Each section opens and closes on its own. */
export function ProfileSection({
  icon: Icon,
  title,
  summary,
  defaultOpen = false,
  children,
}: {
  icon: LucideIcon;
  title: string;
  summary: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details className="profile-panel profile-accordion" open={defaultOpen}>
      <summary>
        <span className="profile-accordion-icon" aria-hidden="true">
          <Icon size={18} />
        </span>
        <span className="profile-accordion-title">
          <strong>{title}</strong>
          <small>{summary}</small>
        </span>
        <ChevronDown className="profile-accordion-chevron" size={18} aria-hidden="true" />
      </summary>
      <div className="profile-accordion-body">{children}</div>
    </details>
  );
}
