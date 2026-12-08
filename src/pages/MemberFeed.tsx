import { useEffect, useRef, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { TriviaNudge } from '../trivia/TriviaWidgets';
import type { FormEvent, MouseEvent } from 'react';
import { Award, MessageCircle, Send, SmilePlus, Trash2, Users } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { useAuth } from '../auth/useAuth';
import { hasAdminScope } from '../auth/permissions';
import { useContent } from '../content/ContentContext';
import { announcementEventPath } from '../content/announcementEvent';
import {
  createFeedPost,
  deleteFeedPost,
  getFeed,
  getFeedItem,
  isFeedType,
  mergeFeedItems,
  REACTIONS,
  setFeedReaction,
  reactionSummary,
} from '../feed/api';
import { deleteFellowshipPost } from '../fellowships/api';
import { VerseOfTheDay } from '../bible/VerseOfTheDay';
import type { FeedItem, FeedReaction } from '../feed/api';
import { FeedCelebrations, FeedGreeting, OwnCelebrationBanner } from '../feed/FeedHighlights';
import { FeedEvents } from '../feed/FeedEvents';
import { useOwnCelebrations } from '../feed/ownCelebrations';
import { CommentThread } from '../feed/Comments';
import { Modal } from '../components/Modal';
import { MentionText, MentionTextarea } from '../feed/MentionField';
import { encodeMentions, plainMentions } from '../feed/mentions';
import type { Mention } from '../feed/mentions';
import './MemberFeed.css';
import { ReportButton } from '../safety/ReportButton';
import { ImagePreview } from '../components/ImagePreview';
import { ProfileCompletion } from '../members/ProfileCompletion';

const labels: Record<FeedItem['type'], string> = {
  ANNOUNCEMENT: 'Church announcement',
  FELLOWSHIP_POST: 'Fellowship update',
  RECOGNITION: 'Recognition',
  MEMBER_POST: 'Member post',
};

const reactions = REACTIONS;

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }).format(date);
}

export function FeedTimestamp({ item }: { item: Pick<FeedItem, 'type' | 'createdAt'> }) {
  return item.createdAt ? (
    <time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time>
  ) : (
    <span>Publication date unavailable</span>
  );
}

const avatarHues = [158, 200, 32, 280, 340, 120, 12, 230];

/** Long posts are clamped in the feed; the full text shows when the post is opened. */
function isLongPost(text: string) {
  return text.length > 360 || text.split('\n').length > 6;
}

function initial(name: string) {
  return name.trim().charAt(0).toUpperCase() || '?';
}

function avatarStyle(name: string) {
  let hash = 0;
  for (const character of name) hash = (hash * 31 + character.charCodeAt(0)) | 0;
  const hue = avatarHues[Math.abs(hash) % avatarHues.length];
  return { background: `hsl(${hue} 55% 92%)`, color: `hsl(${hue} 45% 28%)` };
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

function ReactionPicker({
  item,
  busy,
  onReact,
}: {
  item: FeedItem;
  busy: boolean;
  onReact: (reaction: FeedReaction) => void;
}) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const total = reactions.reduce((sum, reaction) => sum + item.reactionCounts[reaction.type], 0);
  const selected = reactions.find((reaction) => reaction.type === item.myReaction);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !container.current?.contains(event.target))
        setOpen(false);
    }
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  return (
    <div
      className="member-feed-reaction-picker"
      ref={container}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && open) {
          event.preventDefault();
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        className={`member-feed-reaction-trigger${selected ? ' is-reacted' : ''}`}
        type="button"
        aria-expanded={open}
        aria-label={`Choose a reaction, ${total} ${total === 1 ? 'reaction' : 'reactions'}${selected ? `, your reaction: ${selected.label}` : ''}`}
        title="Choose a reaction"
        onClick={() => setOpen(!open)}
      >
        {selected ? (
          <>
            <span aria-hidden="true">{selected.emoji}</span>
            <span className="member-feed-reaction-done" style={{ color: selected.colour }}>
              {selected.done}
            </span>
          </>
        ) : (
          <>
            <SmilePlus size={20} aria-hidden="true" />
            <span>React</span>
          </>
        )}
      </button>
      {total > 0 && (
        <span className="member-feed-reaction-summary" aria-hidden="true">
          <span className="member-feed-reaction-bubbles">
            {reactions
              .filter(({ type }) => item.reactionCounts[type] > 0)
              .sort((a, b) => item.reactionCounts[b.type] - item.reactionCounts[a.type])
              .slice(0, 3)
              .map(({ type, emoji }) => (
                <span key={type}>{emoji}</span>
              ))}
          </span>
          {reactionSummary(total, Boolean(selected))}
        </span>
      )}
      {open && (
        <div className="member-feed-reactions" role="group" aria-label="Reactions">
          {reactions.map(({ type, emoji, label }) => (
            <button
              className="member-feed-reaction"
              type="button"
              key={type}
              aria-label={`${label}, ${item.reactionCounts[type]} ${item.reactionCounts[type] === 1 ? 'reaction' : 'reactions'}`}
              aria-pressed={item.myReaction === type}
              disabled={busy}
              onClick={() => {
                trigger.current?.focus();
                setOpen(false);
                onReact(type);
              }}
            >
              <span aria-hidden="true">{emoji}</span>{' '}
              <span aria-hidden="true">{item.reactionCounts[type]}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MemberFeed() {
  const { user } = useAuth();
  const {
    announcements,
    content: { events },
  } = useContent();
  const [items, setItems] = useState<FeedItem[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [draftMentions, setDraftMentions] = useState<Mention[]>([]);
  // People wished in this visit, so their "Send wishes" turns into "Wishes sent" straight away.
  const [wishedIds, setWishedIds] = useState<ReadonlySet<string>>(() => new Set());
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const version = useRef(0);
  const reactionPending = useRef(false);
  const hasProfile = Boolean(user?.profile);
  const canModerate = hasAdminScope(user, 'feed:moderate');
  const canManageFellowships = hasAdminScope(user, 'fellowships:manage');
  // Fellowship items always report isOwner: false, so compare the author's user ID.
  // Leaders can delete fellowship posts too, but the feed can't tell who leads, so they use the wall.
  const owned = (item: FeedItem) => item.isOwner || Boolean(user && item.author?.id === user.id);
  const canDelete = (item: FeedItem) =>
    item.type === 'MEMBER_POST'
      ? owned(item) || canModerate
      : item.type === 'FELLOWSHIP_POST' &&
        Boolean(item.fellowshipId) &&
        (owned(item) || canManageFellowships);
  const composer = useRef<HTMLTextAreaElement>(null);
  const [openPostId, setOpenPostId] = useState<string | null>(null);
  const [focusComposer, setFocusComposer] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const mine = searchParams.get('view') === 'mine';
  const linkedPost = searchParams.get('post');
  const linkedTypeParam = searchParams.get('type');
  const linkedType = isFeedType(linkedTypeParam) ? linkedTypeParam : 'MEMBER_POST';
  // A linked post that is not on the loaded pages is fetched on its own.
  const [fetchedPost, setFetchedPost] = useState<FeedItem | null>(null);

  // Notifications link to ?post=<id>&type=<type>, which opens that post with its comments.
  const linkedItemId = linkedPost
    ? items.find((entry) => entry.type === linkedType && entry.sourceId === linkedPost)?.id
    : undefined;
  const linkedFetched =
    !linkedItemId &&
    fetchedPost &&
    fetchedPost.type === linkedType &&
    fetchedPost.sourceId === linkedPost
      ? fetchedPost
      : null;
  const openPost =
    items.find((entry) => entry.id === (openPostId ?? linkedItemId)) ??
    (openPostId ? null : linkedFetched);

  useEffect(() => {
    if (loading || !linkedPost || linkedItemId || linkedFetched) return;
    let active = true;
    getFeedItem(linkedType, linkedPost)
      .then((item) => {
        if (active) setFetchedPost(item);
      })
      .catch(() => {
        if (!active) return;
        toast.error('That post is no longer available.');
        setSearchParams(
          (current) => {
            const next = new URLSearchParams(current);
            next.delete('post');
            next.delete('type');
            return next;
          },
          { replace: true },
        );
      });
    return () => {
      active = false;
    };
  }, [loading, linkedPost, linkedType, linkedItemId, linkedFetched, setSearchParams]);

  /** Updates an item wherever it is shown: the feed list or a post opened from a link. */
  function patchItem(id: string, patch: (item: FeedItem) => Partial<FeedItem>) {
    setItems((previous) =>
      previous.map((entry) =>
        entry.id === id ? ({ ...entry, ...patch(entry) } as FeedItem) : entry,
      ),
    );
    setFetchedPost((current) =>
      current?.id === id ? ({ ...current, ...patch(current) } as FeedItem) : current,
    );
  }

  function switchView(next: 'all' | 'mine') {
    if (next === (mine ? 'mine' : 'all')) return;
    setSearchParams((current) => {
      const params = new URLSearchParams(current);
      if (next === 'mine') params.set('view', 'mine');
      else params.delete('view');
      return params;
    });
  }

  function showPost(item: FeedItem, focus = false) {
    setFocusComposer(focus);
    setOpenPostId(item.id);
  }

  function closePost() {
    setOpenPostId(null);
    if (linkedPost)
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          next.delete('post');
          next.delete('type');
          return next;
        },
        { replace: true },
      );
  }

  // Opening the post sits on the whole card, except where people press something else (reactions, links, delete).
  function openFromCard(event: MouseEvent<HTMLElement>, item: FeedItem) {
    if (
      (event.target as HTMLElement).closest(
        'a, button, input, textarea, select, label, [role="menu"]',
      )
    )
      return;
    if (window.getSelection()?.toString()) return;
    showPost(item);
  }

  const authorOf = (item: FeedItem) =>
    item.author?.displayName ?? (item.type === 'ANNOUNCEMENT' ? 'Oasis of Life' : 'Anonymous');

  useEffect(() => {
    setDraft('');
    setDraftMentions([]);
  }, [user?.id]);

  useEffect(() => {
    const current = ++version.current;
    setItems([]);
    setCursor(null);
    setLoading(true);
    setError(null);
    setActionError(null);
    setBusy(null);
    setConfirmDelete(null);
    setOpenPostId(null);
    reactionPending.current = false;
    if (!hasProfile) {
      setLoading(false);
      return () => {
        version.current += 1;
      };
    }
    getFeed(undefined, { mine })
      .then((page) => {
        if (version.current === current) {
          setItems(page.items);
          setCursor(page.nextCursor);
        }
      })
      .catch((failure: unknown) => {
        if (version.current === current)
          setError(errorMessage(failure, 'Your feed could not be loaded.'));
      })
      .finally(() => {
        if (version.current === current) setLoading(false);
      });
    return () => {
      version.current += 1;
    };
  }, [user?.id, hasProfile, attempt, mine]);

  async function share(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || busy || loading || error) return;
    const current = version.current;
    setBusy('share');
    setActionError(null);
    try {
      const post = await createFeedPost(encodeMentions(content, draftMentions));
      if (version.current === current) {
        setItems((previous) => mergeFeedItems([post], previous));
        if (draftMentions.length)
          setWishedIds(
            (current) => new Set([...current, ...draftMentions.map((mention) => mention.id)]),
          );
        setDraft('');
        setDraftMentions([]);
        toast.success('Your post has been shared.');
      }
    } catch (failure) {
      if (version.current === current)
        toast.error(errorMessage(failure, 'Your post could not be shared.'));
    } finally {
      if (version.current === current) setBusy(null);
    }
  }

  async function remove(item: FeedItem) {
    if (busy) return;
    const current = version.current;
    setBusy(item.id);
    setActionError(null);
    try {
      if (item.type === 'FELLOWSHIP_POST' && item.fellowshipId)
        await deleteFellowshipPost(item.fellowshipId, item.sourceId);
      else await deleteFeedPost(item.sourceId);
      if (version.current === current) {
        setItems((previous) => previous.filter((entry) => entry.id !== item.id));
        setConfirmDelete(null);
        toast.success(owned(item) ? 'Your post has been deleted.' : 'The post has been removed.');
      }
    } catch (failure) {
      if (version.current === current)
        toast.error(
          errorMessage(
            failure,
            owned(item) ? 'Your post could not be deleted.' : 'The post could not be removed.',
          ),
        );
    } finally {
      if (version.current === current) setBusy(null);
    }
  }

  async function react(item: FeedItem, selected: FeedReaction) {
    if (busy || reactionPending.current) return;
    reactionPending.current = true;
    const current = version.current;
    const reaction = item.myReaction === selected ? null : selected;
    const reactionCounts = { ...item.reactionCounts };
    if (item.myReaction)
      reactionCounts[item.myReaction] = Math.max(0, reactionCounts[item.myReaction] - 1);
    if (reaction) reactionCounts[reaction] += 1;
    setBusy(`reaction:${item.id}`);
    patchItem(item.id, () => ({ myReaction: reaction, reactionCounts }));
    try {
      await setFeedReaction(item, reaction);
    } catch (failure) {
      if (version.current === current) {
        patchItem(item.id, () => ({
          myReaction: item.myReaction,
          reactionCounts: item.reactionCounts,
        }));
        toast.error(errorMessage(failure, 'Your reaction could not be saved. Please try again.'));
        setBusy(null);
        reactionPending.current = false;
      }
      return;
    }
    try {
      const refreshed = await getFeedItem(item.type, item.sourceId);
      if (version.current === current) {
        patchItem(item.id, () => ({
          reactionCounts: refreshed.reactionCounts,
          myReaction: refreshed.myReaction,
        }));
      }
    } catch {
      // The reaction is saved; keep the optimistic count rather than interrupting with a message.
    } finally {
      if (version.current === current) {
        setBusy(null);
        reactionPending.current = false;
      }
    }
  }

  async function loadMore() {
    if (!cursor || busy) return;
    const current = version.current;
    setBusy('more');
    setActionError(null);
    try {
      const page = await getFeed(cursor, { mine });
      if (version.current === current) {
        setItems((previous) => mergeFeedItems(previous, page.items));
        setCursor(page.nextCursor);
      }
    } catch (failure) {
      if (version.current === current)
        setActionError(errorMessage(failure, 'More updates could not be loaded.'));
    } finally {
      if (version.current === current) setBusy(null);
    }
  }

  const firstName = user?.profile?.firstName;
  const ownCelebrations = useOwnCelebrations(hasProfile);

  function renderPost(item: FeedItem, inModal: boolean) {
    const author = authorOf(item);
    const commentCount = item.commentCount ?? 0;
    const commentable = item.commentCount !== null && item.commentCount !== undefined;
    const long = !inModal && isLongPost(plainMentions(item.text));
    const eventPath =
      item.type === 'ANNOUNCEMENT'
        ? announcementEventPath(
            announcements.find((announcement) => announcement.id === item.sourceId)?.eventId,
            events,
          )
        : null;
    return (
      <>
        <div className="member-feed-item-header">
          <Avatar
            className="member-feed-avatar"
            name={author}
            photoUrl={item.author?.photoUrl}
            style={avatarStyle(author)}
            initials={initial(author)}
          />
          <div className="member-feed-meta">
            <strong>
              {item.author?.memberId ? (
                <Link
                  className="member-feed-author"
                  to={`/portal/people/${encodeURIComponent(item.author.memberId)}`}
                >
                  {author}
                </Link>
              ) : (
                author
              )}
            </strong>
            <span className="member-feed-meta-line">
              <span className="member-feed-type">
                {labels[item.type]}
                {item.fellowshipName ? ` · ${item.fellowshipName}` : ''}
              </span>
              <FeedTimestamp item={item} />
            </span>
          </div>
          {!inModal &&
            !owned(item) &&
            (item.type === 'MEMBER_POST' || item.type === 'FELLOWSHIP_POST') && (
              <ReportButton
                kind={item.type}
                id={item.sourceId}
                author={
                  item.author
                    ? {
                        memberId: item.author.memberId,
                        displayName: item.author.displayName,
                      }
                    : null
                }
                onBlocked={(memberId) =>
                  setItems((previous) =>
                    previous.filter((entry) => entry.author?.memberId !== memberId),
                  )
                }
              />
            )}
          {!inModal && canDelete(item) && (
            <button
              className="member-feed-delete"
              type="button"
              aria-label={owned(item) ? 'Delete post' : `Remove post by ${author}`}
              title={owned(item) ? 'Delete post' : 'Remove post'}
              aria-expanded={confirmDelete === item.id}
              disabled={Boolean(busy)}
              onClick={() => setConfirmDelete(confirmDelete === item.id ? null : item.id)}
            >
              <Trash2 size={18} aria-hidden="true" />
            </button>
          )}
        </div>
        {item.title && <h3>{item.title}</h3>}
        {item.imageUrl && (
          <ImagePreview
            className="member-feed-image"
            src={item.imageUrl}
            alt={item.imageAlt || ''}
          />
        )}
        {item.type === 'RECOGNITION' && item.recipientName && (
          <p className="member-feed-recipient">
            <Award size={16} aria-hidden="true" />
            Celebrating {item.recipientName}
          </p>
        )}
        <p
          className={`member-feed-text${item.type === 'ANNOUNCEMENT' ? ' member-feed-announcement-text' : ''}${long ? ' member-feed-text-clamped' : ''}`}
        >
          <MentionText text={item.text} />
        </p>
        {long && (
          <button className="member-feed-see-more" type="button" onClick={() => showPost(item)}>
            See more
          </button>
        )}
        <div className="member-feed-actions">
          <ReactionPicker
            item={item}
            busy={Boolean(busy)}
            onReact={(type) => {
              void react(item, type);
            }}
          />
          {commentable && (
            <button
              className="member-feed-comment-toggle"
              type="button"
              aria-label={
                commentCount
                  ? `${commentCount} ${commentCount === 1 ? 'comment' : 'comments'}. ${inModal ? 'Write a comment' : 'Open the post to read and comment'}`
                  : 'Write a comment'
              }
              onClick={() => {
                if (inModal)
                  document.getElementById(`comment-${item.type}-${item.sourceId}`)?.focus();
                else showPost(item, true);
              }}
            >
              <MessageCircle size={18} aria-hidden="true" />
              {commentCount > 0
                ? `${commentCount} ${commentCount === 1 ? 'comment' : 'comments'}`
                : 'Comment'}
            </button>
          )}
          {item.type === 'ANNOUNCEMENT' && (
            <Link to={`/announcements/${encodeURIComponent(item.sourceId)}`}>See details</Link>
          )}
          {eventPath && <Link to={eventPath}>View event details</Link>}
          {item.type === 'RECOGNITION' && (
            <Link to={`/portal/recognitions/${encodeURIComponent(item.sourceId)}`}>
              View recognition
            </Link>
          )}
          {item.type === 'FELLOWSHIP_POST' && item.fellowshipId && (
            <Link to={`/portal/fellowships/${encodeURIComponent(item.fellowshipId)}`}>
              Visit fellowship wall
            </Link>
          )}
          {!inModal && canDelete(item) && confirmDelete === item.id && (
            <span className="member-feed-confirm">
              <span>
                {owned(item) ? 'Delete this post?' : `Remove this post by ${author} for everyone?`}
                {item.type === 'FELLOWSHIP_POST'
                  ? ' Its replies on the fellowship wall will be deleted too.'
                  : ''}
              </span>
              <button type="button" disabled={Boolean(busy)} onClick={() => remove(item)}>
                {busy === item.id
                  ? owned(item)
                    ? 'Deleting…'
                    : 'Removing…'
                  : owned(item)
                    ? 'Yes, delete'
                    : 'Yes, remove'}
              </button>
              <button
                type="button"
                disabled={Boolean(busy)}
                onClick={(event) => {
                  event.currentTarget
                    .closest('article')
                    ?.querySelector<HTMLButtonElement>('.member-feed-delete')
                    ?.focus();
                  setConfirmDelete(null);
                }}
              >
                Cancel
              </button>
            </span>
          )}
        </div>
        {inModal && commentable && (
          <CommentThread
            key={item.id}
            item={item}
            total={commentCount}
            autoFocus={focusComposer}
            viewerInitial={initial(firstName ?? 'You')}
            onCountChange={(delta) =>
              patchItem(item.id, (entry) => ({
                commentCount: Math.max(0, (entry.commentCount ?? 0) + delta),
              }))
            }
          />
        )}
      </>
    );
  }

  const composerDisabled = !user?.profile || loading || Boolean(error) || busy === 'share';

  return (
    <div className="member-feed">
      <FeedGreeting firstName={firstName} />
      {ownCelebrations.today && (
        <OwnCelebrationBanner celebration={ownCelebrations.today} firstName={firstName} />
      )}
      {hasProfile && <ProfileCompletion />}
      {hasProfile && <TriviaNudge />}
      <div className="member-feed-layout">
        <div className="member-feed-main">
          <form className="member-feed-composer" onSubmit={share}>
            <Avatar
              className="member-feed-avatar"
              name={firstName ?? 'You'}
              photoUrl={user?.profile?.photoUrl}
              style={avatarStyle(firstName ?? 'You')}
              initials={initial(firstName ?? 'You')}
            />
            <div className="member-feed-composer-body">
              <label htmlFor="feed-post" className="sr-only">
                Share with the community
              </label>
              <MentionTextarea
                textareaRef={composer}
                id="feed-post"
                value={draft}
                onValueChange={setDraft}
                mentions={draftMentions}
                onMentionsChange={setDraftMentions}
                rows={draft ? 3 : 2}
                aria-describedby="feed-post-help"
                placeholder={
                  firstName
                    ? `What’s on your heart, ${firstName}?`
                    : 'Share an update or encouragement…'
                }
                disabled={composerDisabled}
              />
              {!hasProfile && (
                <p>
                  Complete your <Link to="/portal/profile">profile</Link> to read and share updates.
                </p>
              )}
              <div className="member-feed-composer-footer">
                <p id="feed-post-help">
                  <Users size={14} aria-hidden="true" />
                  Visible to signed-in members · type @ to mention someone
                </p>
                <button
                  className="btn btn-small"
                  type="submit"
                  disabled={
                    !user?.profile || loading || Boolean(error) || !draft.trim() || Boolean(busy)
                  }
                >
                  <Send size={15} aria-hidden="true" />
                  {busy === 'share' ? 'Sharing…' : 'Share post'}
                </button>
              </div>
            </div>
          </form>
          <section className="member-feed-updates" aria-labelledby="feed-updates-heading">
            <div className="member-feed-updates-header">
              <h2 id="feed-updates-heading">{mine ? 'Your posts' : 'Your community feed'}</h2>
              <div className="member-feed-tabs" role="group" aria-label="Show">
                <button type="button" aria-pressed={!mine} onClick={() => switchView('all')}>
                  Everyone
                </button>
                <button type="button" aria-pressed={mine} onClick={() => switchView('mine')}>
                  My posts
                </button>
              </div>
            </div>
            {actionError && (
              <p className="member-feed-error" role="alert">
                {actionError}
              </p>
            )}
            {!hasProfile ? (
              <div className="member-feed-state">
                <h3>Your profile is needed</h3>
                <p>
                  Complete your <Link to="/portal/profile">profile</Link> to see your community
                  feed.
                </p>
              </div>
            ) : loading ? (
              <FeedSkeleton />
            ) : error ? (
              <div className="member-feed-state" role="alert">
                <p>{error}</p>
                <button type="button" onClick={() => setAttempt((value) => value + 1)}>
                  Try again
                </button>
              </div>
            ) : items.length === 0 ? (
              mine ? (
                <div className="member-feed-state">
                  <h3>You haven’t posted yet</h3>
                  <p>Posts you share here and on your fellowship wall will show up in this list.</p>
                  <button type="button" onClick={() => composer.current?.focus()}>
                    Write your first post
                  </button>
                </div>
              ) : (
                <div className="member-feed-state">
                  <h3>Nothing here yet</h3>
                  <p>
                    Church news and posts from your community will appear here. Why not share the
                    first encouragement?
                  </p>
                </div>
              )
            ) : (
              <div className="member-feed-list">
                {items.map((item) => (
                  <article
                    className={`member-feed-item member-feed-item-${item.type.toLowerCase().replace('_', '-')}`}
                    key={item.id}
                    id={`feed-item-${item.sourceId}`}
                    onClick={(event) => openFromCard(event, item)}
                  >
                    {renderPost(item, false)}
                  </article>
                ))}
              </div>
            )}
            {cursor && !error && !loading && (
              <button
                className="member-feed-more"
                type="button"
                disabled={Boolean(busy)}
                onClick={loadMore}
              >
                {busy === 'more' ? 'Loading…' : 'Load more updates'}
              </button>
            )}
          </section>
        </div>
        {openPost && (
          <Modal open size="large" title={labels[openPost.type]} onClose={closePost}>
            <article className="member-feed-item member-feed-post-detail">
              {renderPost(openPost, true)}
            </article>
          </Modal>
        )}
        <aside className="member-feed-aside" aria-label="Community highlights">
          <FeedEvents />
          <VerseOfTheDay />
          <FeedCelebrations
            enabled={hasProfile}
            sharing={ownCelebrations.sharing}
            selfMemberId={user?.profile?.id}
            wishedIds={wishedIds}
            onSendWishes={(message, mention) => {
              setDraft(message);
              setDraftMentions([mention]);
              composer.current?.focus();
              composer.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
              });
            }}
          />
        </aside>
      </div>
    </div>
  );
}

function FeedSkeleton() {
  return (
    <div className="member-feed-list" role="status" aria-label="Loading your feed">
      {[0, 1, 2].map((index) => (
        <div className="member-feed-item member-feed-skeleton" key={index} aria-hidden="true">
          <div className="member-feed-item-header">
            <span className="member-feed-avatar" />
            <div className="member-feed-meta">
              <span className="skeleton-line short" />
              <span className="skeleton-line tiny" />
            </div>
          </div>
          <span className="skeleton-line" />
          <span className="skeleton-line medium" />
        </div>
      ))}
      <span className="sr-only">Loading your feed…</span>
    </div>
  );
}
