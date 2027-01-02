import { birthdayCountdown, birthdayDate } from '../../../common/children/birthday';
import type { Child } from '../../../common/children/types';

const born = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

/** One child in the admin list. Only their parents can change or remove them. */
export function AdminChildCard({ child }: { child: Child }) {
  return (
    <li className="child-card">
      <div>
        <strong>{child.name}</strong>
        <p className="report-meta">
          Born {born(child.dateOfBirth)} · {child.age} years old ·{' '}
          {birthdayDate(child.nextBirthday.date)} ({birthdayCountdown(child)})
        </p>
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
        {child.grownUp && <p className="report-meta">18 or over with no account of their own</p>}
      </div>
    </li>
  );
}
