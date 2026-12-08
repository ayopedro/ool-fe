import { ExternalLink } from 'lucide-react';

export function NewTabIndicator() {
  return (
    <>
      <ExternalLink className="external-icon" aria-hidden="true" />
      <span className="sr-only"> (opens in a new tab)</span>
    </>
  );
}
