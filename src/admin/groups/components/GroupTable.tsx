import type { Group } from '../../../common/groups/api/groups';
import { GroupRow } from './GroupRow';

type Can = { readMembers: boolean; writeMembers: boolean; write: boolean; delete: boolean };

/** The admin list of groups, one row each with its actions. */
export function GroupTable({
  groups,
  busy,
  can,
  setSelected,
  setEditing,
  archive,
  remove,
}: {
  groups: Group[];
  busy: boolean;
  can: Can;
  setSelected: (group: Group) => void;
  setEditing: (group: Group) => void;
  archive: (group: Group) => Promise<void>;
  remove: (group: Group) => Promise<void>;
}) {
  return (
    <div className="admin-panel admin-table-scroll" tabIndex={0} role="region" aria-label="Groups">
      <table className="admin-table">
        <thead>
          <tr>
            <th scope="col">Group</th>
            <th scope="col">Membership</th>
            <th scope="col">Leader</th>
            <th scope="col" className="table-actions-cell">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {groups.map((group) => (
            <GroupRow
              key={group.id}
              group={group}
              busy={busy}
              can={can}
              onMembers={() => setSelected(group)}
              onEdit={() => setEditing(group)}
              onArchive={() => {
                void archive(group);
              }}
              onDelete={() => {
                void remove(group);
              }}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}
