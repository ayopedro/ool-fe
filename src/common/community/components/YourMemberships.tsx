import { Link } from 'react-router-dom';
import { Loading } from '../../components/Loading';
import { ArrowRight, Clock } from 'lucide-react';
import type { MembershipItem, MembershipKind } from '../memberships';
import { GroupCover } from '../../groups/components/GroupCard';
import { communityIcons } from '../../groups/communityIcons';
import './YourMemberships.css';
import { EmptyState, ErrorState } from '../../components/StateMessage';

const copy: Record<MembershipKind, { title: string; empty: string; noun: string }> = {
  groups: {
    title: 'Your groups',
    empty: "You haven't joined a group yet. Find one below.",
    noun: 'group',
  },
  departments: {
    title: 'Your departments',
    empty: "You aren't in a department yet. Explore below and ask a leader to add you.",
    noun: 'department',
  },
  fellowships: {
    title: 'Your house fellowships',
    empty: "You haven't joined a house fellowship yet. Find one near you below.",
    noun: 'fellowship',
  },
};

export function YourMemberships({
  kind,
  items,
  error,
  onRetry,
  hrefFor,
}: {
  kind: MembershipKind;
  items: MembershipItem[] | null;
  error: string | null;
  onRetry: () => void;
  hrefFor: (item: MembershipItem) => string;
}) {
  const text = copy[kind];
  return (
    <section className="your-memberships" aria-labelledby={`your-${kind}`}>
      <div className="your-memberships-head">
        <h2 id={`your-${kind}`}>{text.title}</h2>
        {items && items.length > 0 && <span>{items.filter((item) => !item.pending).length}</span>}
      </div>
      {error ? (
        <ErrorState title={`${text.title} could not be loaded`} size="inline" onRetry={onRetry}>
          {error}
        </ErrorState>
      ) : !items ? (
        <Loading className="your-memberships-empty">Loading…</Loading>
      ) : items.length === 0 ? (
        <EmptyState size="inline">{text.empty}</EmptyState>
      ) : (
        <ul className="your-memberships-list">
          {items.map((item) => (
            <li key={item.id}>
              <Link to={hrefFor(item)} className={item.pending ? 'is-pending' : undefined}>
                <GroupCover
                  group={{
                    id: item.id,
                    name: item.name,
                    tagline: item.subtitle ?? '',
                    image: item.image ?? '',
                    hue: item.hue ?? '',
                  }}
                  className="your-memberships-cover"
                  icon={communityIcons[kind]}
                />
                <span className="your-memberships-text">
                  <strong>{item.name}</strong>
                  {item.pending ? (
                    <span className="your-memberships-pending">
                      <Clock size={16} aria-hidden="true" />
                      Request pending
                    </span>
                  ) : (
                    item.subtitle && <span>{item.subtitle}</span>
                  )}
                </span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function ExploreHeading({ kind }: { kind: MembershipKind }) {
  return (
    <div className="explore-heading">
      <h2>Explore more {kind === 'fellowships' ? 'house fellowships' : kind}</h2>
    </div>
  );
}
