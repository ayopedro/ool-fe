export function AccessHeading({ children }: { children?: React.ReactNode }) {
  return (
    <div className="admin-page-heading">
      <div>
        <p className="admin-overline">Administration</p>
        <h1>Access and roles</h1>
        <p>
          Each person has one account type. Admins can also hold multiple permission roles, so they
          only receive the access they need.
        </p>
      </div>
      {children && <div className="access-heading-actions">{children}</div>}
    </div>
  );
}
