import { Link } from 'react-router-dom';
import { Loading } from './Loading';
import { useState } from 'react';
import { Bookmark } from 'lucide-react';
import { sampleAnnouncement } from '../data/announcements';
import { WallInteractions } from './WallInteractions';
import { useContent } from '../content/ContentContext';
import { isStreamUrl } from '../content/livestream';
import { announcementEventPath } from '../content/announcementEvent';

export type WallFilter = 'All' | 'Announcements' | 'Messages' | 'Celebrations' | 'Groups' | 'Saved';
const filters: WallFilter[] = [
  'All',
  'Announcements',
  'Messages',
  'Celebrations',
  'Groups',
  'Saved',
];

const updates: {
  id: string;
  category: Exclude<WallFilter, 'All' | 'Saved'>;
  author: string;
  initials: string;
  label: string;
  title: string;
  text: string;
  link?: { to: string; label: string };
  people?: { id: string; name: string }[];
  imageUrl?: string | null;
  imageAlt?: string | null;
}[] = [
  {
    ...sampleAnnouncement,
    category: 'Announcements',
    author: 'Oasis of Life',
    initials: 'OL',
    label: 'Sample announcement',
    link: { to: '/events', label: 'Explore events' },
  },
  {
    id: 'group',
    category: 'Groups',
    author: 'Your groups',
    initials: 'OL',
    label: 'Sample group update',
    title: 'Find your people.',
    text: 'Your groups are a place to share encouragement and stay in touch throughout the week.',
    link: { to: '/portal/groups', label: 'Visit My Groups' },
  },
  {
    id: 'pastor',
    category: 'Messages',
    author: 'Pastor’s desk',
    initials: 'PD',
    label: 'Sample message',
    title: 'A word for the journey',
    text: 'Whatever this week holds, remember that you are not walking alone. Let’s keep encouraging one another and trusting God together.',
    link: { to: '/pastors-desk', label: 'Visit the pastor’s desk' },
  },
  {
    id: 'birthday',
    category: 'Celebrations',
    author: 'Our church family',
    initials: 'CF',
    label: 'Sample birthday',
    title: 'Happy birthday, Grace!',
    text: 'We’re celebrating you today. May this new year be filled with joy, grace and beautiful moments.',
    people: [{ id: 'grace-adeyemi', name: 'Grace' }],
  },
  {
    id: 'anniversary',
    category: 'Celebrations',
    author: 'Our church family',
    initials: 'CF',
    label: 'Sample anniversary',
    title: 'Happy anniversary, Daniel & Ruth!',
    text: 'Celebrating your journey together and praying for many more years of love and laughter.',
    people: [
      { id: 'daniel-okafor', name: 'Daniel' },
      { id: 'ruth-mensah', name: 'Ruth' },
    ],
  },
  {
    id: 'devotional',
    category: 'Messages',
    author: 'Daily encouragement',
    initials: 'DE',
    label: 'Sample devotional',
    title: 'Make a little room for the Word.',
    text: '“God is our refuge and strength, a very present help in trouble.” Psalm 46:1 · KJV',
    link: { to: '/devotionals', label: 'Explore devotionals' },
  },
];

export function CommunityFeed({
  filter,
  onFilter,
}: {
  filter: WallFilter;
  onFilter: (filter: WallFilter) => void;
}) {
  const {
    announcements,
    announcementsStatus,
    retryCommunity,
    content: { events },
  } = useContent();
  const [reactions, setReactions] = useState<Record<string, string | null>>({});
  const [replies, setReplies] = useState<Record<string, string[]>>({});
  const [bookmarks, setBookmarks] = useState<{ ids: string[]; error: boolean }>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('ool-wall-bookmarks') ?? '[]');
      if (!Array.isArray(saved) || !saved.every((id) => typeof id === 'string'))
        throw new Error('Invalid saved updates');
      return { ids: saved, error: false };
    } catch {
      return { ids: [], error: true };
    }
  });

  function toggleBookmark(id: string) {
    const ids = bookmarks.ids.includes(id)
      ? bookmarks.ids.filter((item) => item !== id)
      : [...bookmarks.ids, id];
    try {
      localStorage.setItem('ool-wall-bookmarks', JSON.stringify(ids));
      setBookmarks({ ids, error: false });
    } catch {
      setBookmarks({ ids: bookmarks.ids, error: true });
    }
  }

  const allUpdates: typeof updates = [
    ...announcements.map((item) => {
      const eventPath = announcementEventPath(item.eventId, events);
      return {
        id: `announcement-${item.id}`,
        category: 'Announcements' as const,
        author: 'Oasis of Life',
        initials: 'OL',
        label: 'Announcement',
        title: item.title,
        text: item.body,
        imageUrl: item.imageUrl,
        imageAlt: item.imageAlt,
        ...(eventPath ? { link: { to: eventPath, label: 'View event details' } } : {}),
      };
    }),
    ...updates.filter((item) => item.category !== 'Announcements'),
  ];
  const visible =
    filter === 'All'
      ? allUpdates
      : allUpdates.filter((item) =>
          filter === 'Saved' ? bookmarks.ids.includes(item.id) : item.category === filter,
        );
  return (
    <section className="community-feed" id="community-feed" aria-labelledby="wall-feed-title">
      <div className="wall-section-heading">
        <div>
          <h2 id="wall-feed-title">The community wall</h2>
          <p>A little of everything, from all of us.</p>
        </div>
        <span className="wall-sample-label">Includes sample updates</span>
      </div>
      <p className="wall-bookmark-note">Save an update to find it again on this browser.</p>
      <p className="wall-interaction-note">
        Reactions and replies are a preview only; they are not shared.
      </p>
      {announcementsStatus === 'loading' && <Loading>Loading announcements…</Loading>}
      {announcementsStatus === 'error' && (
        <p role="alert">
          Could not load announcements.{' '}
          <button type="button" onClick={retryCommunity}>
            Try again
          </button>
        </p>
      )}
      {bookmarks.error && (
        <p className="error" role="alert">
          Saved updates could not be accessed on this browser.
        </p>
      )}
      <div className="wall-filters" role="group" aria-label="Filter community updates">
        {filters.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={filter === item}
            onClick={() => onFilter(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">
        {visible.length} {visible.length === 1 ? 'update' : 'updates'} shown
      </p>
      {filter === 'Saved' && visible.length === 0 && (
        <p>No saved updates yet. Choose “Save for later” on an update to keep it here.</p>
      )}
      <div className="wall-updates">
        {visible.map((item) => (
          <article
            className={`wall-update${item.category === 'Celebrations' ? ' wall-update-celebration' : ''}`}
            key={item.id}
          >
            <div className="wall-update-byline">
              <span className="wall-avatar" aria-hidden="true">
                {item.initials}
              </span>
              <div>
                <strong>{item.author}</strong>
                <span>{item.label}</span>
              </div>
              <button
                className="wall-save"
                type="button"
                aria-label={`Save ${item.title} for later`}
                aria-pressed={bookmarks.ids.includes(item.id)}
                title="Save for later"
                onClick={() => toggleBookmark(item.id)}
              >
                <Bookmark
                  size={18}
                  aria-hidden="true"
                  fill={bookmarks.ids.includes(item.id) ? 'currentColor' : 'none'}
                />
                <span>{bookmarks.ids.includes(item.id) ? 'Saved' : 'Save for later'}</span>
              </button>
            </div>
            <h3>{item.title}</h3>
            <p className="wall-update-text">{item.text}</p>
            {item.imageUrl && isStreamUrl(item.imageUrl) && (
              <img
                className="wall-announcement-image"
                src={item.imageUrl}
                alt={item.imageAlt ?? ''}
                loading="lazy"
              />
            )}
            {item.link && (
              <Link className="wall-update-link" to={item.link.to}>
                {item.link.label}
              </Link>
            )}
            {item.people && (
              <div className="wall-person-links">
                {item.people.map((person) => (
                  <Link key={person.id} to={`/portal/members/${person.id}`}>
                    Write on {person.name}’s wall →
                  </Link>
                ))}
              </div>
            )}
            <WallInteractions
              celebration={item.category === 'Celebrations'}
              reaction={reactions[item.id] ?? null}
              onReaction={(reaction) =>
                setReactions((current) => ({ ...current, [item.id]: reaction }))
              }
              messages={replies[item.id] ?? []}
              onAddMessage={(message) =>
                setReplies((current) => ({
                  ...current,
                  [item.id]: [...(current[item.id] ?? []), message],
                }))
              }
            />
          </article>
        ))}
      </div>
    </section>
  );
}
