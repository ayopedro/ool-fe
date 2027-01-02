import type { Child } from '../../../common/children/types';

/** What's next for a child of 15–17: their own account, or a nudge once they're past it. */
export function ChildNote({ child, onCancelLink }: { child: Child; onCancelLink?: () => void }) {
  const { firstName } = child;
  if (child.linkRequested)
    return (
      <div className="child-account-note is-linked">
        <p>
          We’ve asked {child.linkRequested.name} to confirm they’re {firstName}. Once they do, their
          own account joins your family.
        </p>
        {onCancelLink && (
          <button className="btn btn-small btn-ghost" type="button" onClick={onCancelLink}>
            Take back the request
          </button>
        )}
      </div>
    );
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
        {firstName} is 18 or over now. Give them their own account so they stay in your family, or
        remove them.
      </p>
    );
  if (child.canHaveAccount)
    return (
      <p className="child-account-note">
        {firstName} is 15 or over and can now have their own account. They’ll stay in your family.
      </p>
    );
  return null;
}
