import { type LucideIcon, ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

/**
 * One card on the profile pages. It opens and closes on its own, unless `fixed`: then it's always
 * open, with no toggle.
 */
export function ProfileSection({
  icon: Icon,
  title,
  summary,
  defaultOpen = false,
  fixed = false,
  children,
}: {
  icon: LucideIcon;
  title: string;
  summary: string;
  defaultOpen?: boolean;
  fixed?: boolean;
  children: ReactNode;
}) {
  const head = (
    <>
      <span className="profile-accordion-icon" aria-hidden="true">
        <Icon size={20} />
      </span>
      <span className="profile-accordion-title">
        <strong>{title}</strong>
        <small>{summary}</small>
      </span>
    </>
  );
  if (fixed)
    return (
      <section
        className="profile-panel profile-accordion profile-accordion-fixed"
        aria-label={title}
      >
        <div className="profile-accordion-head">{head}</div>
        <div className="profile-accordion-body">{children}</div>
      </section>
    );
  return (
    <details className="profile-panel profile-accordion" open={defaultOpen}>
      <summary>
        {head}
        <ChevronDown className="profile-accordion-chevron" size={20} aria-hidden="true" />
      </summary>
      <div className="profile-accordion-body">{children}</div>
    </details>
  );
}
