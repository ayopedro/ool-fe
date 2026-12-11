import type { ReactNode } from 'react';
import '../../common/site/pages/ChurchPages.css';
import './Privacy.css';

export type LegalSection = { id: string; title: string };

/** A long policy page (privacy, terms): a hero, the date, a contents list and the sections. */
export function LegalPage({
  eyebrow,
  title,
  summary,
  updated,
  lead,
  sections,
  children,
}: {
  eyebrow: string;
  title: string;
  summary: ReactNode;
  updated: string;
  lead: ReactNode;
  sections: LegalSection[];
  children: ReactNode;
}) {
  return (
    <>
      <div className="church-page-hero" data-eyebrow={eyebrow}>
        <h1>{title}</h1>
        <p>{summary}</p>
      </div>
      <div className="section privacy-page">
        <p className="privacy-updated">Last updated {updated}</p>
        <p className="privacy-lead">{lead}</p>

        <nav className="privacy-contents" aria-label="On this page">
          <h2>On this page</h2>
          <ol>
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>{section.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        {children}
      </div>
    </>
  );
}

/** One titled section of a policy page, linked from its contents list. */
export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="privacy-section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}
