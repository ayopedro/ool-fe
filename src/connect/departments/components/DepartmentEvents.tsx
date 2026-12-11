import { Modal } from '../../../common/components/Modal';
import { useTeamEvents } from '../useTeamEvents';
import { TeamEventItem } from './TeamEventItem';
import { TeamEventForm } from './TeamEventForm';
import './DepartmentEvents.css';

type Props = {
  kind?: 'departments' | 'groups';
  id: string;
  canManage: boolean;
  /** Whether the add form is open; it's opened from the page's Actions menu. */
  adding: boolean;
  onAddingChange: (adding: boolean) => void;
};

/**
 * A department's or group's upcoming events, including regular meetings that repeat.
 * Leaders and admins who manage it can add and remove them.
 */
export function DepartmentEvents({
  kind = 'departments',
  id,
  canManage,
  adding,
  onAddingChange,
}: Props) {
  const team = useTeamEvents(kind, id, onAddingChange);
  const { events, busy } = team;
  if (!events) return null;
  return (
    <>
      {events.length > 0 && (
        <section className="dept-events" aria-labelledby="dept-events-title">
          <div className="dept-events-head">
            <h2 id="dept-events-title">Coming up</h2>
          </div>
          <ul className="dept-events-list">
            {events.map((item) => (
              <TeamEventItem
                key={item.id}
                item={item}
                busy={busy}
                onDelete={
                  canManage
                    ? () => {
                        void team.remove(item);
                      }
                    : undefined
                }
              />
            ))}
          </ul>
          {canManage && (
            <p className="dept-events-note">
              Members see these on their calendar in Oasis Connect. Only this{' '}
              {kind === 'groups' ? 'group' : 'department'}&rsquo;s members can see them unless you
              share them on the website.
            </p>
          )}
        </section>
      )}
      <Modal open={adding} size="large" title="Add an event" onClose={team.closeForm}>
        <TeamEventForm team={team} />
      </Modal>
    </>
  );
}
