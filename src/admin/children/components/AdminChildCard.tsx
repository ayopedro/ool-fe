import { childSummary } from '../../../common/children/birthday';
import type { Child } from '../../../common/children/types';

/** One child in the admin list. Only their parents can change or remove them. */
export function AdminChildCard({ child }: { child: Child }) {
  return (
    <li className="child-card">
      <div>
        <strong>{child.name}</strong>
        <p className="report-meta">{childSummary(child)}</p>
        <p className="report-meta">
          Parents: {child.guardians.map((guardian) => guardian.name).join(', ') || 'none'}
        </p>
        {child.account && (
          <p className="report-meta">
            {child.account.status === 'joined'
              ? 'Has their own account, which holds their details'
              : 'Invited to their own account'}
          </p>
        )}
        {child.grownUp && <p className="report-meta">Past 15 to 17 with no account of their own</p>}
      </div>
    </li>
  );
}
