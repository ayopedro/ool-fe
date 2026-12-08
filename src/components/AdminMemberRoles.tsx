import { useState } from 'react';
import { sampleMembers } from '../data/adminMembers';
import { sampleRoles } from '../data/adminRoles';
import './AdminMemberRoles.css';

export function AdminMemberRoles() {
  const [memberId, setMemberId] = useState(sampleMembers[0].id);
  const [role, setRole] = useState('');
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const member = sampleMembers.find((item) => item.id === memberId)!;
  const assignedRole = assignments[memberId];

  function removeAssignment() {
    setAssignments((current) => {
      const next = { ...current };
      delete next[memberId];
      return next;
    });
  }

  return (
    <section className="admin-panel admin-member-roles" aria-labelledby="member-role-title">
      <div className="admin-panel-heading">
        <div>
          <h2 id="member-role-title">Member role assignments</h2>
          <p>Try assigning or removing an example role for a fictional member.</p>
        </div>
      </div>
      <p className="admin-role-warning">
        Preview only: selections disappear when you leave this page and do not grant, remove or save
        access. Only a super admin should assign real admin access.
      </p>
      <div className="admin-role-controls">
        <label>
          Example member
          <select
            value={memberId}
            onChange={(event) => {
              setMemberId(event.target.value);
              setRole('');
            }}
          >
            {sampleMembers.map((item) => (
              <option value={item.id} key={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Example role
          <select value={role} onChange={(event) => setRole(event.target.value)}>
            <option value="">Choose a role</option>
            {sampleRoles.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <button
          className="admin-outline-button"
          type="button"
          disabled={!role}
          onClick={() => setAssignments((current) => ({ ...current, [memberId]: role }))}
        >
          Preview assignment
        </button>
      </div>
      <div className="admin-role-result" aria-live="polite">
        <p>
          <strong>{member.name}</strong> ·{' '}
          {assignedRole ? `${assignedRole} (temporary preview)` : 'No example role selected'}
        </p>
        {assignedRole && (
          <button className="admin-outline-button" type="button" onClick={removeAssignment}>
            Remove preview role
          </button>
        )}
      </div>
      <p className="admin-role-warning">
        Help requests and their notifications require backend access controls limited to designated
        Help Bank administrators and the pastor; this role preview cannot provide privacy.
      </p>
    </section>
  );
}
