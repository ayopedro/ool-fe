import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { GivingAccount } from '../../settings/church';
import '../pages/ChurchPages.css';

/** Copies one bank detail, with a short confirmation. */
export function CopyDetail({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="give-detail">
      <dt>{label}</dt>
      <dd>
        <span>{value}</span>
        <button
          type="button"
          aria-label={`Copy ${label.toLowerCase()}`}
          title="Copy"
          onClick={() => {
            void navigator.clipboard
              ?.writeText(value)
              .then(() => {
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1600);
              })
              .catch(() => undefined);
          }}
        >
          {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          <span className="sr-only">{copied ? 'Copied' : ''}</span>
        </button>
      </dd>
    </div>
  );
}

/** The church's bank details, with this reason's reference when it has one. */
export function BankDetails({
  account,
  reference,
}: {
  account: GivingAccount;
  reference?: string | null;
}) {
  const ref = reference || account.reference;
  return (
    <dl>
      <CopyDetail label="Account name" value={account.accountName} />
      {account.bank && (
        <div className="give-detail">
          <dt>Bank</dt>
          <dd>
            <span>{account.bank}</span>
          </dd>
        </div>
      )}
      {account.sortCode && <CopyDetail label="Sort code" value={account.sortCode} />}
      {account.accountNumber && <CopyDetail label="Account number" value={account.accountNumber} />}
      {ref && <CopyDetail label="Reference" value={ref} />}
    </dl>
  );
}
