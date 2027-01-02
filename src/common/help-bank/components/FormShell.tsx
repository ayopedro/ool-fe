import { usePortalPath } from '../../hooks/usePortalPath';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { HelpBankTermsGate } from '../terms/HelpBankTerms';

export function FormShell({
  title,
  intro,
  children,
}: {
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  const hb = usePortalPath();
  return (
    <div className="section help-form-page">
      <Link className="directory-back" to={hb('/help-bank')}>
        <ArrowLeft size={16} aria-hidden="true" />
        Help Bank
      </Link>
      <h1>{title}</h1>
      <p className="help-form-intro">{intro}</p>
      <HelpBankTermsGate>{children}</HelpBankTermsGate>
    </div>
  );
}
