import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Info } from 'lucide-react';
import { Modal } from '../../components/Modal';
import './CommunityHeader.css';

/**
 * The top of a group, department or house fellowship page: a back link, the name with a one-line
 * summary, and small icon buttons. Everything else about it (description, leader, when it meets)
 * opens in a dialog from the info button, so the wall starts near the top of the screen.
 */
export function CommunityHeader({
  backTo,
  backLabel,
  title,
  summary,
  thumbnail,
  actions,
  info,
  children,
}: {
  backTo: string;
  backLabel: string;
  title: string;
  summary?: ReactNode;
  /** A small cover picture before the name. */
  thumbnail?: ReactNode;
  /** Icon buttons and menus beside the info button. */
  actions?: ReactNode;
  /** What the info dialog shows. */
  info: ReactNode;
  /** Shown under the name, such as a join button. */
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <header className="community-header">
      <Link className="community-back" to={backTo}>
        <ArrowLeft size={15} aria-hidden="true" /> {backLabel}
      </Link>
      <div className="community-header-row">
        {thumbnail}
        <div className="community-header-title">
          <h1>{title}</h1>
          {summary && <p>{summary}</p>}
        </div>
        <div className="community-header-actions">
          {actions}
          <button
            type="button"
            className="community-icon-button"
            aria-label={`About ${title}`}
            title="About"
            onClick={() => setOpen(true)}
          >
            <Info size={19} aria-hidden="true" />
          </button>
        </div>
      </div>
      {children}
      <Modal open={open} title={title} onClose={() => setOpen(false)}>
        <div className="community-info">{info}</div>
      </Modal>
    </header>
  );
}

/** One labelled fact in the info dialog, such as who leads it. */
export function InfoItem({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="community-info-item">
      <span className="community-info-icon" aria-hidden="true">
        {icon}
      </span>
      <div>
        <dt>{label}</dt>
        <dd>{children}</dd>
      </div>
    </div>
  );
}
