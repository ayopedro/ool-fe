import type { AccountTypeCounts } from '../types';
import { ACCOUNT_TYPES } from '../accessOptions';

export type AccountType = (typeof ACCOUNT_TYPES)[number];

export function AccountTypes({
  counts: accountCounts,
  onOpen: setOpenType,
}: {
  counts: AccountTypeCounts;
  onOpen: (type: AccountType) => void;
}) {
  return (
    <section aria-labelledby="access-account-types-title">
      <div className="access-section-heading">
        <h2 id="access-account-types-title">Account types</h2>
        <span className="access-count">{ACCOUNT_TYPES.length}</span>
      </div>
      <ul className="access-account-types">
        {ACCOUNT_TYPES.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.type}>
              <button
                className={`access-account-card is-${item.type}`}
                type="button"
                aria-haspopup="dialog"
                onClick={() => setOpenType(item)}
              >
                <span className="access-account-card-icon" aria-hidden="true">
                  <Icon size={20} />
                </span>
                <span className="access-account-card-count">
                  {accountCounts[item.type].toLocaleString('en-GB')}
                </span>
                <span className="access-account-card-label">{item.label}</span>
                <span className="access-account-card-text">{item.description}</span>
                <span className="access-account-card-more">
                  See who<span aria-hidden="true"> →</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
