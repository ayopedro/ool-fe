import type { ReactNode } from 'react';

type Props = {
  id: string;
  title: string;
  subtitle: ReactNode;
  /** How many grid columns it spans. */
  span?: 2 | 3;
  /** Shown beside the title, such as a link or a badge. */
  aside?: ReactNode;
  children: ReactNode;
};

/** One panel of the admin overview. */
export function OverviewPanel({ id, title, subtitle, span, aside, children }: Props) {
  return (
    <section
      className={`admin-panel overview-panel${span ? ` overview-span-${span}` : ''}`}
      aria-labelledby={id}
    >
      <div className="overview-panel-head">
        <div>
          <h2 id={id}>{title}</h2>
          <p>{subtitle}</p>
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}
