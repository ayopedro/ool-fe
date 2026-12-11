import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

type Props = {
  id: string;
  icon: LucideIcon;
  title: string;
  description: ReactNode;
  /** Shown at the end of the header, such as an on/off switch. */
  action?: ReactNode;
  children: ReactNode;
};

/** One section of the church settings page. */
export function SettingsCard({ id, icon: Icon, title, description, action, children }: Props) {
  return (
    <section className="church-settings-card" aria-labelledby={id}>
      <header>
        <span aria-hidden="true">
          <Icon size={18} />
        </span>
        <div>
          <h2 id={id}>{title}</h2>
          <p>{description}</p>
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}
