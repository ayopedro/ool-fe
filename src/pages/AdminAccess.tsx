import { useState } from 'react'
import { Plus } from 'lucide-react'
import { AdminRoleEditor } from '../components/AdminRoleEditor'
import { AdminMemberRoles } from '../components/AdminMemberRoles'
import { adminActions, adminModules, sampleRoles } from '../data/adminRoles'
import './AdminDashboard.css'

export function AdminAccess() {
  const [selected, setSelected] = useState(0)
  const [creating, setCreating] = useState(false)
  const role = sampleRoles[selected]
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div><h1>Roles & access</h1><p>Explore how access can be organised across your church team.</p></div>
        {!creating && <button className="admin-outline-button" type="button" onClick={() => setCreating(true)}><Plus size={16} aria-hidden="true" /> Set up a role</button>}
      </div>
      <p className="admin-access-notice">Example roles only. This preview does not grant or restrict access; the backend must enforce permissions.</p>
      {creating ? <AdminRoleEditor onCancel={() => setCreating(false)} /> : <section className="admin-panel">
        <div className="admin-panel-heading"><div><h2>Module permissions</h2><p>{role.description}</p></div></div>
        <div className="admin-table-tools">
          <label>Example role<select value={selected} onChange={(event) => setSelected(Number(event.target.value))}>{sampleRoles.map((item, index) => <option value={index} key={item.name}>{item.name}</option>)}</select></label>
        </div>
        <div className="admin-table-scroll" tabIndex={0} role="region" aria-label={`${role.name} example permissions`}>
          <table className="admin-table">
            <thead><tr><th scope="col">Module</th>{adminActions.map((action) => <th scope="col" key={action}>{action[0].toUpperCase() + action.slice(1)}</th>)}</tr></thead>
            <tbody>{adminModules.map((module) => (
              <tr key={module}><th scope="row">{module}</th>{adminActions.map((action) => <td key={action}>{role.permissions[module]?.includes(action) ? 'Allowed' : 'Not assigned'}</td>)}</tr>
            ))}</tbody>
          </table>
        </div>
      </section>}
      {!creating && <AdminMemberRoles />}
    </div>
  )
}
