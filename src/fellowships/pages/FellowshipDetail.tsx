import { usePortalPath } from '../../hooks/usePortalPath';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../auth/useAuth';
import { useConfirmation } from '../../components/useConfirmation';
import { useState, useRef } from 'react';
import { useLoad } from '../../hooks/useLoad';
import {
  getFellowship,
  getFellowshipWall,
  getMeetingLocation,
  getMembershipRequests,
  requestFellowshipMembership,
  createFellowshipPost,
  mergeReplies,
  deleteFellowshipPost,
  approveMembershipRequest,
  rejectMembershipRequest,
  getFellowshipReplies,
} from '../api/fellowships';
import { usePagedList } from '../../hooks/usePagedList';
import { hasAdminScope } from '../../auth/permissions';
import type { FellowshipPost, MembershipRequest } from '../api/types';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import { formErrorMessage } from '../../auth/formErrors';
import { formatDateTime } from '../../lib/dates';
import { ReportButton } from '../../safety/components/ReportButton';
import { Trash2, ArrowLeft, MapPin, UsersRound, MonitorPlay } from 'lucide-react';
import { PostComposer } from '../components/PostComposer';
import { Loading } from '../../components/Loading';
import { safeMeetingUrl, leaderName, meetingLabel } from '../format';
import { NewTabIndicator } from '../../components/NewTabIndicator';

export function FellowshipDetail() {
  const portalPath = usePortalPath();
  const { id = '' } = useParams();
  const { user, loading: authLoading } = useAuth();
  const confirm = useConfirmation();
  const [requestBusy, setRequestBusy] = useState(false);
  const [postBusy, setPostBusy] = useState(false);
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [postBody, setPostBody] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [replyOpen, setReplyOpen] = useState<Record<string, boolean>>({});
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyMemberId, setBusyMemberId] = useState<string | null>(null);
  const [replyPages, setReplyPages] = useState<
    Record<string, { loading: boolean; error: string | null; empty: boolean }>
  >({});
  const replyRequests = useRef(new Set<string>());
  const detail = useLoad(
    ['fellowships', id, user?.id],
    () => getFellowship(id),
    'This fellowship could not be loaded.',
    { enabled: !authLoading },
  );
  const fellowship = detail.data;
  const setFellowship = detail.setData;
  const loading = authLoading || detail.query.isPending || (detail.query.isFetching && !fellowship);
  const { error } = detail;
  const fellowshipId = fellowship?.id;
  const wall = usePagedList(
    ['fellowships', fellowshipId, 'wall'],
    (cursor: string | null) => getFellowshipWall(fellowshipId ?? '', cursor ?? undefined),
    (page) => page.nextCursor,
    'The fellowship wall could not be loaded.',
    { enabled: Boolean(fellowshipId) },
  );
  const posts = wall.items ?? [];
  const setPosts = wall.setItems;
  const wallLoading = !wall.items && !wall.error;
  const wallError = wall.error;
  const locationFellowshipId = fellowship?.meetingMode !== 'ONLINE' ? fellowship?.id : undefined;

  const showLocation = Boolean(user && locationFellowshipId);
  const meeting = useLoad(
    ['fellowships', locationFellowshipId, 'location'],
    () => getMeetingLocation(locationFellowshipId ?? '').then(({ address }) => address),
    'The meeting address could not be loaded.',
    { enabled: showLocation },
  );
  const location = showLocation ? meeting.data : null;
  const locationError = showLocation ? meeting.error : null;
  const locationLoading = showLocation && meeting.query.isFetching;

  const isLeader = Boolean(user && fellowship?.currentUserMembershipState === 'LEADER');
  const canPost = Boolean(
    user &&
    fellowship &&
    ['MEMBER', 'LEADER'].includes(fellowship.currentUserMembershipState ?? ''),
  );
  const isManager = hasAdminScope(user, 'fellowships:manage');
  const canReviewRequests = isLeader || isManager;
  const canDeletePost = (post: FellowshipPost) =>
    Boolean(user && (post.author.id === user.id || isLeader || isManager));

  const reviewing = canReviewRequests && Boolean(fellowshipId);
  const pending = useLoad(
    ['fellowships', fellowshipId, 'requests'],
    () => getMembershipRequests(fellowshipId ?? ''),
    'Membership requests could not be loaded.',
    { enabled: reviewing },
  );
  const requests = reviewing ? (pending.data ?? []) : [];
  const requestsError = reviewing ? pending.error : null;
  const requestsLoading = reviewing && pending.query.isFetching;
  const setRequests = (update: (current: MembershipRequest[]) => MembershipRequest[]) =>
    pending.setData((current) => update(current ?? []));

  async function joinFellowship() {
    if (requestBusy) return;
    setRequestBusy(true);
    try {
      if (!fellowshipId) return;
      const result = await requestFellowshipMembership(fellowshipId);
      setFellowship((current) =>
        current ? { ...current, currentUserMembershipState: result.status } : current,
      );
      toast.success(
        result.status === 'PENDING'
          ? 'Your request has been sent to the fellowship leader.'
          : 'You’re already a member of this fellowship.',
      );
    } catch (failure) {
      toast.error(errorMessage(failure, 'Your membership request could not be sent.'));
    } finally {
      setRequestBusy(false);
    }
  }

  async function submitPost(body: string, parentId?: string) {
    if (postBusy || !fellowshipId) return;
    setPostBusy(true);
    setActionError(null);
    try {
      const post = await createFellowshipPost(fellowshipId, body, parentId);
      setPosts((current) =>
        parentId
          ? current.map((item) =>
              item.id === parentId
                ? { ...item, replies: mergeReplies(item.replies ?? [], [post]) }
                : item,
            )
          : [{ ...post, replies: [] }, ...current],
      );
      if (parentId) {
        setReplyDrafts((current) => ({ ...current, [parentId]: '' }));
        setReplyOpen((current) => ({ ...current, [parentId]: false }));
      } else setPostBody('');
      toast.success('Your post has been shared.');
    } catch (failure) {
      toast.error(formErrorMessage(failure, 'Your post could not be shared.', ['content']));
      throw failure;
    } finally {
      setPostBusy(false);
    }
  }

  async function deletePost(post: FellowshipPost) {
    if (deletingPostId || !fellowshipId || !user) return;
    const own = post.author.id === user.id;
    const kind = post.parentId ? 'reply' : 'post';
    const whose = own
      ? `your ${kind}`
      : `this ${kind} by ${post.author.displayName || 'a fellowship member'}`;
    if (
      !(await confirm({
        message: `Delete ${whose}?${post.parentId ? '' : ' Its replies will be deleted too.'}`,
        confirmLabel: `Delete ${kind}`,
      }))
    )
      return;
    setDeletingPostId(post.id);
    try {
      await deleteFellowshipPost(fellowshipId, post.id);
      setPosts((current) =>
        post.parentId
          ? current.map((item) =>
              item.id === post.parentId
                ? { ...item, replies: (item.replies ?? []).filter((reply) => reply.id !== post.id) }
                : item,
            )
          : current.filter((item) => item.id !== post.id),
      );
      toast.success(post.parentId ? 'Reply deleted.' : 'Post deleted.');
    } catch (failure) {
      toast.error(errorMessage(failure, `The ${kind} could not be deleted.`));
    } finally {
      setDeletingPostId(null);
    }
  }

  async function reviewRequest(memberId: string, approve: boolean) {
    setBusyMemberId(memberId);
    try {
      if (!fellowshipId) return;
      if (approve) await approveMembershipRequest(fellowshipId, memberId);
      else await rejectMembershipRequest(fellowshipId, memberId);
      setRequests((current) => current.filter((request) => request.member.id !== memberId));
      if (approve)
        setFellowship((current) =>
          current ? { ...current, memberCount: current.memberCount + 1 } : current,
        );
      toast.success(approve ? 'Membership approved.' : 'Membership request declined.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'The membership request could not be updated.'));
    } finally {
      setBusyMemberId(null);
    }
  }

  async function loadMorePosts() {
    setActionError(null);
    const failure = await wall.loadMore('More posts could not be loaded.');
    if (failure) setActionError(failure);
  }

  function reloadWall() {
    replyRequests.current.clear();
    setReplyPages({});
    wall.reload();
  }

  async function loadMoreReplies(post: FellowshipPost) {
    if (!fellowshipId || !post.repliesNextCursor || replyRequests.current.has(post.id)) return;
    replyRequests.current.add(post.id);
    setReplyPages((current) => ({
      ...current,
      [post.id]: { loading: true, error: null, empty: false },
    }));
    try {
      const page = await getFellowshipReplies(fellowshipId, post.id, post.repliesNextCursor);
      setPosts((current) =>
        current.map((item) =>
          item.id === post.id
            ? {
                ...item,
                replies: mergeReplies(item.replies ?? [], page.items),
                repliesNextCursor: page.nextCursor,
              }
            : item,
        ),
      );
      setReplyPages((current) => ({
        ...current,
        [post.id]: {
          loading: false,
          error: null,
          empty: page.items.length === 0 && !page.nextCursor,
        },
      }));
    } catch (failure) {
      setReplyPages((current) => ({
        ...current,
        [post.id]: {
          loading: false,
          error: errorMessage(failure, 'More replies could not be loaded.'),
          empty: false,
        },
      }));
    } finally {
      replyRequests.current.delete(post.id);
    }
  }

  function renderPost(post: FellowshipPost, depth = 0): React.ReactNode {
    const children = post.replies ?? [];
    const replyPage = replyPages[post.id];
    const authorName = post.author.displayName;
    return (
      <article
        className="fellowship-post"
        key={post.id}
        style={{ '--thread-depth': Math.min(depth, 4) } as React.CSSProperties}
      >
        <div className="fellowship-post-byline">
          <strong>{authorName || 'Fellowship member'}</strong>
          <time dateTime={post.createdAt}>{formatDateTime(post.createdAt)}</time>
          {user && post.author.id !== user.id && (
            <ReportButton
              kind="FELLOWSHIP_POST"
              id={post.id}
              author={{ memberId: post.author.memberId, displayName: authorName || 'this member' }}
              onBlocked={(memberId) =>
                setPosts((current) =>
                  current
                    .filter((entry) => entry.author.memberId !== memberId)
                    .map((entry) => ({
                      ...entry,
                      replies: entry.replies?.filter((reply) => reply.author.memberId !== memberId),
                    })),
                )
              }
            />
          )}
          {canDeletePost(post) && (
            <button
              className="fellowship-post-delete"
              type="button"
              disabled={deletingPostId !== null}
              aria-label={`Delete ${post.parentId ? 'reply' : 'post'} by ${authorName || 'fellowship member'}`}
              title={post.parentId ? 'Delete reply' : 'Delete post'}
              onClick={() => {
                void deletePost(post);
              }}
            >
              <Trash2 size={15} aria-hidden="true" />
              {deletingPostId === post.id && <span className="sr-only">Deleting…</span>}
            </button>
          )}
        </div>
        <p className="fellowship-post-body">{post.content}</p>
        {canPost && depth === 0 && (
          <button
            className="fellowship-reply-toggle"
            type="button"
            aria-expanded={Boolean(replyOpen[post.id])}
            onClick={() =>
              setReplyOpen((current) => ({ ...current, [post.id]: !current[post.id] }))
            }
          >
            {replyOpen[post.id] ? 'Cancel reply' : 'Reply'}
          </button>
        )}
        {canPost && replyOpen[post.id] && (
          <PostComposer
            id={`reply-${post.id}`}
            draft={replyDrafts[post.id] ?? ''}
            onDraftChange={(value) =>
              setReplyDrafts((current) => ({ ...current, [post.id]: value }))
            }
            onShare={(content) => submitPost(content, post.id)}
            busy={postBusy}
            reply
          />
        )}
        {children.length > 0 && (
          <div className="fellowship-replies">
            {children.map((child) => renderPost(child, depth + 1))}
          </div>
        )}
        {depth === 0 && (post.repliesNextCursor || replyPage?.error || replyPage?.empty) && (
          <div className="fellowship-reply-pagination">
            {replyPage?.error && (
              <p className="fellowship-error" role="alert">
                {replyPage.error}
              </p>
            )}
            {replyPage?.empty && <p role="status">No more replies.</p>}
            {post.repliesNextCursor && (
              <button
                className="btn btn-ghost btn-small"
                type="button"
                disabled={replyPage?.loading}
                onClick={() => loadMoreReplies(post)}
              >
                {replyPage?.loading
                  ? 'Loading replies…'
                  : replyPage?.error
                    ? 'Try loading replies again'
                    : 'Load more replies'}
              </button>
            )}
            {replyPage?.loading && (
              <span className="sr-only" role="status">
                Loading replies…
              </span>
            )}
          </div>
        )}
      </article>
    );
  }

  if (loading)
    return (
      <div className="fellowships fellowship-detail page-top">
        <Loading>Loading fellowship…</Loading>
      </div>
    );
  if (error || !fellowship)
    return (
      <div className="fellowships fellowship-detail page-top">
        <Link className="fellowship-back" to={portalPath('/fellowships')}>
          <ArrowLeft size={17} aria-hidden="true" /> All house fellowships
        </Link>
        <div className="fellowship-message fellowship-message-error" role="alert">
          <p>{error ?? 'This fellowship could not be found.'}</p>
          <button className="btn btn-small" type="button" onClick={detail.reload}>
            Try again
          </button>
        </div>
      </div>
    );

  const membershipStatus = fellowship.currentUserMembershipState;
  const onlineMeetingUrl = safeMeetingUrl(fellowship.onlineMeetingUrl);

  return (
    <div className="fellowships fellowship-detail page-top">
      <Link className="fellowship-back" to={portalPath('/fellowships')}>
        <ArrowLeft size={17} aria-hidden="true" /> All house fellowships
      </Link>
      <header className="fellowship-detail-heading">
        <div>
          <p className="fellowship-area">
            <MapPin size={16} aria-hidden="true" />
            {fellowship.area}
          </p>
          <h1>{fellowship.name}</h1>
          <p className="fellowship-detail-description">{fellowship.description}</p>
        </div>
        <div className="fellowship-leader-block">
          <span className="fellowship-leader-icon">
            <UsersRound size={20} aria-hidden="true" />
          </span>
          <span>
            <small>Led by</small>
            <strong>{leaderName(fellowship)}</strong>
          </span>
        </div>
      </header>

      <section className="fellowship-meeting" aria-labelledby="fellowship-meeting-title">
        <div className="fellowship-meeting-icon" aria-hidden="true">
          {fellowship.meetingMode === 'IN_PERSON' ? <MapPin /> : <MonitorPlay />}
        </div>
        <div className="fellowship-meeting-copy">
          <h2 id="fellowship-meeting-title">Weekly gathering</h2>
          <p>{meetingLabel(fellowship)}</p>
          <p>
            {fellowship.meetingMode === 'ONLINE'
              ? 'Online'
              : fellowship.meetingMode === 'HYBRID'
                ? 'Online and in person'
                : 'In person'}
            {fellowship.venueName ? ` · ${fellowship.venueName}` : ''}
          </p>
          {fellowship.meetingMode !== 'ONLINE' && (
            <div className="fellowship-location">
              {user ? (
                location ? (
                  <p>
                    <MapPin size={16} aria-hidden="true" />
                    {location}
                  </p>
                ) : locationError ? (
                  <p className="fellowship-error" role="alert">
                    {locationError}
                  </p>
                ) : locationLoading ? (
                  <Loading>Loading meeting address…</Loading>
                ) : (
                  <p>No meeting address has been provided.</p>
                )
              ) : (
                <p>
                  <MapPin size={16} aria-hidden="true" />
                  Sign in to see the meeting address.
                </p>
              )}
            </div>
          )}
          {fellowship.meetingMode !== 'IN_PERSON' && onlineMeetingUrl && (
            <a className="link" href={onlineMeetingUrl} target="_blank" rel="noopener noreferrer">
              Open online meeting <NewTabIndicator />
            </a>
          )}
          {fellowship.meetingMode !== 'IN_PERSON' &&
            fellowship.onlineMeetingUrl &&
            !onlineMeetingUrl && (
              <p className="fellowship-error">
                The online meeting link is invalid. Contact the fellowship leader.
              </p>
            )}
        </div>
        <p className="fellowship-member-count">
          <UsersRound size={17} aria-hidden="true" />
          {fellowship.memberCount} {fellowship.memberCount === 1 ? 'member' : 'members'}
        </p>
      </section>

      <section className="fellowship-membership">
        {authLoading && <Loading>Checking your session…</Loading>}
        {!authLoading &&
          (!user || membershipStatus === 'NONE') &&
          (user ? (
            <button className="btn" type="button" disabled={requestBusy} onClick={joinFellowship}>
              {requestBusy ? 'Sending request…' : 'Request to join'}
            </button>
          ) : (
            <p>
              <Link
                className="link"
                to="/login"
                state={{ returnTo: portalPath(`/fellowships/${encodeURIComponent(id)}`) }}
              >
                Sign in
              </Link>{' '}
              to request membership and join the conversation.
            </p>
          ))}
        {user && membershipStatus === 'PENDING' && (
          <p className="fellowship-pending" role="status">
            Your membership request is awaiting leader approval.
          </p>
        )}
        {user && (membershipStatus === 'MEMBER' || membershipStatus === 'LEADER') && (
          <p className="fellowship-approved">
            You’re {membershipStatus === 'LEADER' ? 'the leader' : 'a member'} of this fellowship.
          </p>
        )}
        {user && membershipStatus === null && (
          <p className="fellowship-error">
            Membership status is unavailable. Refresh the page to try again.
          </p>
        )}
      </section>
      <p className="fellowship-manual-link">
        <Link className="link" to="/fellowship-manual">
          Read the shared fellowship manual
        </Link>
      </p>

      {canReviewRequests && (requests.length > 0 || requestsLoading || requestsError) && (
        <section className="fellowship-requests" aria-labelledby="fellowship-requests-title">
          <h2 id="fellowship-requests-title">
            Membership requests
            {requests.length > 0 && (
              <span className="fellowship-request-count">{requests.length}</span>
            )}
          </h2>
          {!isLeader && (
            <p className="muted">You can review these because you manage fellowships.</p>
          )}
          {requestsLoading && <Loading>Loading membership requests…</Loading>}
          {requestsError && (
            <p className="fellowship-error" role="alert">
              {requestsError}
            </p>
          )}
          {requests.map((request) => (
            <article className="fellowship-request" key={request.member.id}>
              <div>
                <strong>
                  {request.member.firstName} {request.member.lastName}
                </strong>
                <time dateTime={request.createdAt}>
                  Requested {new Date(request.createdAt).toLocaleDateString()}
                </time>
              </div>
              <div className="fellowship-request-actions">
                <button
                  type="button"
                  className="btn btn-small"
                  disabled={busyMemberId !== null}
                  onClick={() => reviewRequest(request.member.id, true)}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-small"
                  disabled={busyMemberId !== null}
                  onClick={() => reviewRequest(request.member.id, false)}
                >
                  Decline
                </button>
              </div>
            </article>
          ))}
        </section>
      )}

      <section className="fellowship-wall" aria-labelledby="fellowship-wall-title">
        <div className="fellowship-wall-heading">
          <div>
            <h2 id="fellowship-wall-title">Community wall</h2>
            <p>Public updates and conversations from this fellowship.</p>
          </div>
        </div>
        {canPost ? (
          <PostComposer
            id="fellowship-post"
            draft={postBody}
            onDraftChange={setPostBody}
            onShare={submitPost}
            busy={postBusy}
          />
        ) : (
          <p className="fellowship-posting-note">
            {user
              ? 'Only approved members can post or reply.'
              : 'Posts are public. Sign in and request membership to join the conversation.'}
          </p>
        )}
        {actionError && (
          <p className="fellowship-error" role="alert">
            {actionError}
          </p>
        )}
        {wallLoading && <Loading>Loading the wall…</Loading>}
        {wallError && (
          <div className="fellowship-message fellowship-message-error" role="alert">
            <p>{wallError}</p>
            <button className="btn btn-small" type="button" onClick={reloadWall}>
              Try again
            </button>
          </div>
        )}
        {!wallLoading && !wallError && posts.length === 0 && (
          <p className="fellowship-empty-wall">
            There are no posts yet.{' '}
            {canPost ? 'Start the conversation.' : 'Check back for updates.'}
          </p>
        )}
        {!wallLoading && !wallError && posts.length > 0 && (
          <div className="fellowship-post-list">{posts.map((post) => renderPost(post))}</div>
        )}
        {!wallError && wall.hasMore && (
          <button
            className="btn btn-ghost"
            type="button"
            disabled={wall.loadingMore}
            onClick={() => {
              void loadMorePosts();
            }}
          >
            {wall.loadingMore ? 'Loading…' : 'Load more posts'}
          </button>
        )}
      </section>
    </div>
  );
}
