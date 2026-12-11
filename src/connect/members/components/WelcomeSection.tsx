import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

type Props = { id: string; icon: LucideIcon; title: string; intro: string; children: ReactNode };

/** One question on the welcome step. */
export function WelcomeSection({ id, icon: Icon, title, intro, children }: Props) {
  return (
    <section className="welcome-serve" aria-labelledby={id}>
      <span className="welcome-serve-icon" aria-hidden="true">
        <Icon size={22} />
      </span>
      <div>
        <h2 id={id}>{title}</h2>
        <p>{intro}</p>
      </div>
      {children}
    </section>
  );
}
