import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Modal } from '../../../common/components/Modal';
import { Loading } from '../../../common/components/Loading';
import { ErrorState } from '../../../common/components/StateMessage';
import { Avatar } from '../../components/Avatar';
import { type FeedReaction, type ReactableItem, getFeedReactions } from '../api/feed';
import { reactions } from '../feedFormat';
import './ReactionsList.css';

/** Who reacted to a post, with a tab for each reaction given. */
export function ReactionsList({
  item,
  open,
  onClose,
}: {
  item: ReactableItem;
  open: boolean;
  onClose: () => void;
}) {
  const [filter, setFilter] = useState<FeedReaction | null>(null);
  const reactors = useQuery({
    queryKey: ['feed', 'reactions', item.type, item.sourceId, item.reactionCounts],
    queryFn: () => getFeedReactions(item),
    enabled: open,
  });
  const people = reactors.data ?? [];
  const given = reactions.filter(({ type }) => people.some((row) => row.reaction === type));
  const shown = filter ? people.filter((row) => row.reaction === filter) : people;

  return (
    <Modal open={open} title="Reactions" onClose={onClose}>
      {reactors.isPending ? (
        <Loading>Loading reactions…</Loading>
      ) : reactors.isError ? (
        <ErrorState title="Reactions couldn’t be loaded" size="inline">
          Please try again in a moment.
        </ErrorState>
      ) : (
        <>
          {given.length > 1 && (
            <div className="reactions-list-tabs" role="group" aria-label="Show reactions">
              <button type="button" aria-pressed={filter === null} onClick={() => setFilter(null)}>
                All {people.length}
              </button>
              {given.map(({ type, emoji, label }) => {
                const count = people.filter((row) => row.reaction === type).length;
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={filter === type}
                    aria-label={`${label}, ${count}`}
                    onClick={() => setFilter(type)}
                  >
                    <span aria-hidden="true">{emoji}</span> {count}
                  </button>
                );
              })}
            </div>
          )}
          {shown.length ? (
            <ul className="reactions-list">
              {shown.map((row) => {
                const reaction = reactions.find(({ type }) => type === row.reaction);
                const name = row.isMe ? 'You' : row.member.displayName;
                const inner = (
                  <>
                    <span className="reactions-list-person">
                      <Avatar
                        name={row.member.displayName}
                        photoUrl={row.member.photoUrl}
                        className="reactions-list-avatar"
                      />
                      <span className="reactions-list-emoji" aria-hidden="true">
                        {reaction?.emoji}
                      </span>
                    </span>
                    <span className="reactions-list-name">{name}</span>
                    <span className="sr-only">, {reaction?.label}</span>
                  </>
                );
                return (
                  <li key={row.member.id}>
                    {row.isMe ? (
                      <span className="reactions-list-row">{inner}</span>
                    ) : (
                      <Link
                        className="reactions-list-row"
                        to={`/portal/people/${encodeURIComponent(row.member.id)}`}
                      >
                        {inner}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="reactions-list-empty">No reactions to show.</p>
          )}
        </>
      )}
    </Modal>
  );
}
