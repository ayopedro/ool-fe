import { useEffect, useRef, useState } from 'react';
import { CalendarPlus, ChevronDown, ClipboardList } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

export type TeamAction = 'event' | 'rota';

const LABELS: Record<TeamAction, { label: string; hint: string; icon: LucideIcon }> = {
  event: {
    label: 'Add an event',
    hint: 'A meeting, rehearsal or outing',
    icon: CalendarPlus,
  },
  rota: {
    label: 'Plan the monthly rota',
    hint: 'Who serves where, and when',
    icon: ClipboardList,
  },
};

/** The "Actions" menu for people who lead or manage a department or group. */
export function TeamActions({
  actions,
  onChoose,
}: {
  actions: TeamAction[];
  onChoose: (action: TeamAction) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    root.current?.querySelector<HTMLButtonElement>('[role="menuitem"]')?.focus();
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  function move(event: React.KeyboardEvent) {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const items = [
      ...(root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? []),
    ];
    const index = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(index + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus();
  }

  return (
    <div className="team-actions" ref={root}>
      <button
        ref={button}
        type="button"
        className="btn btn-small is-icon-end"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        Actions <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open && (
        <div className="team-actions-menu" role="menu" onKeyDown={move}>
          {actions.map((action) => {
            const { label, hint, icon: Icon } = LABELS[action];
            return (
              <button
                key={action}
                type="button"
                role="menuitem"
                onClick={() => {
                  setOpen(false);
                  onChoose(action);
                }}
              >
                <Icon size={16} aria-hidden="true" />
                <span>
                  <strong>{label}</strong>
                  <small>{hint}</small>
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
