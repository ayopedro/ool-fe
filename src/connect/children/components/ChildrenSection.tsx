import { useState } from 'react';
import { Loading } from '../../../common/components/Loading';
import { useMyChildren } from '../../../common/children/queries';
import { MIN_ACCOUNT_AGE } from '../../../common/children/types';
import { useChildActions } from '../useChildActions';
import { useSpouse } from '../../../common/spouse/api';
import { ChildCard } from './ChildCard';
import { ChildEditor } from './ChildEditor';
import './Children.css';

/** The children a parent has added: their birthdays, and adding or changing them. */
export function ChildrenSection({
  myMemberId,
  lastName,
}: {
  myMemberId?: string;
  lastName?: string;
}) {
  const children = useMyChildren(true);
  const actions = useChildActions();
  // Their spouse is offered as the other parent. Without it, everything else still works.
  const spouse = useSpouse().data?.spouse ?? null;
  const [adding, setAdding] = useState(false);
  const list = children.data ?? [];

  return (
    <div className="children-section">
      <p className="profile-hint">
        Children under {MIN_ACCOUNT_AGE} can’t sign up themselves, so add them here. Only you, any
        other parent you add and church admins can see their details. Their birthdays show on your
        calendar, and you can choose to celebrate a child’s birthday with the church: members then
        see their name and birthday (day and month only). From {MIN_ACCOUNT_AGE} you can give them
        their own account, and they stay in your family.
      </p>
      {children.error && (
        <p className="profile-notice" role="alert">
          {children.error}{' '}
          <button className="btn btn-small" type="button" onClick={children.reload}>
            Try again
          </button>
        </p>
      )}
      {!children.data && !children.error && <Loading>Loading your children…</Loading>}
      {list.length > 0 && (
        <ul className="child-list">
          {list.map((child) => (
            <ChildCard key={child.id} child={child} myMemberId={myMemberId} spouse={spouse} />
          ))}
        </ul>
      )}
      {children.data && list.length === 0 && !adding && (
        <p className="profile-hint">You haven’t added any children yet.</p>
      )}
      {adding ? (
        <div className="child-card">
          <ChildEditor
            child={null}
            lastName={lastName}
            spouseName={spouse?.name}
            onSave={async (values) => {
              await actions.add(values);
              setAdding(false);
            }}
            onCancel={() => setAdding(false)}
          />
        </div>
      ) : (
        children.data && (
          <button className="btn btn-small" type="button" onClick={() => setAdding(true)}>
            Add a child
          </button>
        )
      )}
    </div>
  );
}
