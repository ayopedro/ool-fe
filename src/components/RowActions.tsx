import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { MoreHorizontal } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import './RowActions.css';

export type RowAction = {
  label: string;
  icon?: LucideIcon;
  /** An action. Leave out for a link. */
  onSelect?: () => void;
  /** A link inside the app. */
  to?: string;
  /** Shown in red, for deleting and the like. */
  danger?: boolean;
  disabled?: boolean;
  /** Left out of the menu when true, so callers can list actions by permission. */
  hidden?: boolean;
};

/**
 * The "⋯" button on a table or list row, opening its actions in a menu. The menu floats above
 * the page, so it isn't cut off by a table's scrolling box, and opens upwards near the bottom.
 */
export function RowActions({
  label,
  actions,
  disabled = false,
}: {
  label: string;
  actions: RowAction[];
  disabled?: boolean;
}) {
  const items = actions.filter((action) => !action.hidden);
  const [open, setOpen] = useState(false);
  const [place, setPlace] = useState<{
    top: number;
    right: number;
    up: boolean;
  } | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!open || !button.current) return;
    const rect = button.current.getBoundingClientRect();
    const up =
      rect.bottom + 8 + Math.min(items.length * 44 + 12, 320) > window.innerHeight &&
      rect.top > window.innerHeight / 2;
    setPlace({
      top: up ? rect.top - 6 : rect.bottom + 6,
      right: Math.max(8, window.innerWidth - rect.right),
      up,
    });
  }, [open, items.length]);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const outside = (event: PointerEvent) => {
      if (
        !menu.current?.contains(event.target as Node) &&
        !button.current?.contains(event.target as Node)
      )
        close();
    };
    const key = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        close();
        button.current?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', key);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', key);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [open]);

  useEffect(() => {
    if (open && place)
      menu.current
        ?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')
        ?.focus();
  }, [open, place]);

  if (!items.length) return null;

  function move(event: React.KeyboardEvent) {
    if (event.key === 'Tab') {
      setOpen(false);
      return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const all = [...(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
    const index = all.indexOf(document.activeElement as HTMLElement);
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? all.length - 1
          : (index + (event.key === 'ArrowDown' ? 1 : -1) + all.length) % all.length;
    all[next]?.focus();
  }

  const choose = (action: RowAction) => {
    setOpen(false);
    action.onSelect?.();
  };

  return (
    <>
      <button
        ref={button}
        className="row-actions-button"
        type="button"
        aria-label={`Actions for ${label}`}
        title="Actions"
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((value) => !value)}
      >
        <MoreHorizontal size={18} aria-hidden="true" />
      </button>
      {open &&
        place &&
        createPortal(
          <div
            ref={menu}
            className={`row-actions-menu${place.up ? ' is-up' : ''}`}
            role="menu"
            aria-label={`Actions for ${label}`}
            style={{ top: place.top, right: place.right }}
            onKeyDown={move}
          >
            {items.map((action) => {
              const Icon = action.icon;
              const content = (
                <>
                  {Icon && <Icon size={16} aria-hidden="true" />}
                  <span>{action.label}</span>
                </>
              );
              const className = `row-actions-item${action.danger ? ' is-danger' : ''}`;
              return action.to && !action.disabled ? (
                <Link
                  key={action.label}
                  className={className}
                  role="menuitem"
                  to={action.to}
                  onClick={() => setOpen(false)}
                >
                  {content}
                </Link>
              ) : (
                <button
                  key={action.label}
                  className={className}
                  type="button"
                  role="menuitem"
                  aria-disabled={action.disabled || undefined}
                  disabled={action.disabled}
                  onClick={() => choose(action)}
                >
                  {content}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}
