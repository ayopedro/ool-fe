import { Check, Lock, Search, ShieldAlert } from 'lucide-react';
import type { Scope } from '../scopes';
import type { RoleEditorState } from '../useRoleEditor';
import { EmptyState } from '../../../common/components/StateMessage';

export function PermissionPicker({ scopes, editor }: { scopes: Scope[]; editor: RoleEditorState }) {
  const { filter, setFilter, groups, included, effective, selected, toggle } = editor;
  return (
    <fieldset className="access-permissions">
      <legend>Permissions</legend>
      {scopes.length > 8 && (
        <label className="access-search-field access-filter">
          <span className="sr-only">Filter permissions</span>
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            placeholder="Filter permissions"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          />
        </label>
      )}
      {scopes.length === 0 && <EmptyState size="inline">No permissions are available.</EmptyState>}
      {scopes.length > 0 && groups.length === 0 && (
        <EmptyState size="inline">No permissions match “{filter}”.</EmptyState>
      )}
      <div className="access-permission-groups">
        {groups.map((group, index) => {
          const selectable = group.scopes.filter((scope) => !included.has(scope.name));
          const chosen = group.scopes.filter((scope) => effective.has(scope.id)).length;
          const all = selectable.every((scope) => selected.has(scope.id));
          return (
            <div
              className="access-permission-group"
              key={group.category}
              role="group"
              aria-labelledby={`access-group-${index}`}
            >
              <div className="access-permission-group-heading">
                <strong id={`access-group-${index}`}>{group.category}</strong>
                <span className="access-muted">
                  {chosen}/{group.scopes.length}
                </span>
                {selectable.length > 0 && (
                  <button
                    className="access-link-button"
                    type="button"
                    onClick={() => {
                      void toggle(selectable, !all);
                    }}
                  >
                    {all ? 'Clear' : 'Select all'}
                  </button>
                )}
              </div>
              <ul className="access-scope-list">
                {group.scopes.map((scope) => {
                  const grantedBy = included.get(scope.name);
                  const describedBy = `access-scope-${scope.id}-description`;
                  return (
                    <li key={scope.id}>
                      <label
                        className={`access-scope${grantedBy ? ' included' : ''}`}
                        title={scope.name}
                      >
                        <input
                          type="checkbox"
                          checked={effective.has(scope.id)}
                          disabled={Boolean(grantedBy)}
                          aria-describedby={describedBy}
                          onChange={(event) => {
                            void toggle([scope], event.target.checked);
                          }}
                        />
                        <span className="access-scope-box" aria-hidden="true">
                          {grantedBy ? <Lock size={16} /> : <Check size={16} />}
                        </span>
                        <span className="access-scope-text">
                          <span className="access-scope-label">
                            {scope.label}
                            {scope.sensitive && (
                              <span className="access-sensitive">
                                <ShieldAlert size={16} aria-hidden="true" />
                                Private data
                              </span>
                            )}
                          </span>
                          <span className="access-scope-description" id={describedBy}>
                            {grantedBy
                              ? `Included in “${grantedBy.map((item) => item.label).join('”, “')}”.`
                              : scope.description}
                          </span>
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </fieldset>
  );
}
