import type { Child } from '../../../common/children/types';

/** What's next for a child of 15 or over: their own account, or a nudge once they're 18. */
export function ChildNote({ child }: { child: Child }) {
  const { firstName } = child;
  if (child.account?.status === 'joined')
    return (
      <p className="child-account-note is-linked">
        {firstName} has their own account and keeps their name and birthday up to date. They stay in
        your family.
      </p>
    );
  if (child.account)
    return (
      <p className="child-account-note is-linked">
        We’ve invited {firstName} to their own account. They stay in your family, and their details
        are theirs to change once they sign up.
      </p>
    );
  if (child.grownUp)
    return (
      <p className="child-account-note is-grown-up">
        {firstName} is {child.age} now. Give them their own account so they stay in your family, or
        remove them.
      </p>
    );
  if (child.canHaveAccount)
    return (
      <p className="child-account-note">
        {firstName} is {child.age} and can now have their own account. They’ll stay in your family.
      </p>
    );
  return null;
}
