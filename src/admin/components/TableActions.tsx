import { Link } from 'react-router-dom';
import { RowActions, type RowAction } from './RowActions';
import './TableActions.css';

/**
 * A table row's actions: icon buttons on wide screens, folded into the "⋯" menu on phones.
 * Each button has its label as its accessible name and tooltip.
 */
export function TableActions({
  label,
  actions,
  disabled = false,
}: {
  /** What the row is, e.g. the group's name, for the menu button's label. */
  label: string;
  actions: RowAction[];
  disabled?: boolean;
}) {
  const shown = actions.filter((action) => !action.hidden);
  if (!shown.length) return null;
  return (
    <div className="table-actions">
      <div className="table-actions-buttons">
        {shown.map((action) => {
          const Icon = action.icon;
          const className = `table-action${action.danger ? ' is-danger' : ''}`;
          const content = Icon ? <Icon size={16} aria-hidden="true" /> : action.label;
          return action.to ? (
            <Link
              key={action.label}
              className={className}
              to={action.to}
              aria-label={action.label}
              title={action.label}
            >
              {content}
            </Link>
          ) : (
            <button
              key={action.label}
              className={className}
              type="button"
              aria-label={action.label}
              title={action.label}
              disabled={disabled || action.disabled}
              onClick={action.onSelect}
            >
              {content}
            </button>
          );
        })}
      </div>
      <div className="table-actions-menu">
        <RowActions label={label} actions={shown} disabled={disabled} />
      </div>
    </div>
  );
}
