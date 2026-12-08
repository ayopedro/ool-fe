import { useEffect, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { Loading } from '../components/Loading';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  HandHeart,
  MessageCircle,
  Send,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { useConfirmation } from '../components/Confirmation';
import { GroupCover } from '../components/GroupCard';
import { DepartmentMembership, GroupDetail, GroupMembership } from './Groups';
import { joinMode } from '../content/groupAccess';
import {
  createWallPost,
  deleteWallPost,
  getDepartmentDetail,
  getWallAccess,
  getWallPosts,
  getWallReplies,
  replyToWallPost,
} from '../departments/wall';
import type {
  DepartmentDetail,
  WallAccess,
  WallPost,
  WallTarget,
  WallThread,
} from '../departments/wall';
import { PrayerWall } from './PrayerWall';
import { DepartmentRequests } from '../departments/DepartmentRequests';
import { DepartmentEvents } from '../departments/DepartmentEvents';
import { DepartmentRoster } from '../departments/DepartmentRoster';
import { TeamActions, type TeamAction } from '../departments/TeamActions';
import { ChurchCalendar } from '../calendar/ChurchCalendar';
import { hasAdminScope, isWorker } from '../auth/permissions';
import { addGroupMember, getGroup, listGroupMembers, type Group } from '../groups/api';
import { MemberSelect, type MemberOption } from '../components/MemberSelect';
import './DepartmentWall.css';
import { ReportButton } from '../safety/ReportButton';

function message(failure: unknown, fallback: string) {
  return failure instanceof Error ? failure.message : fallback;
}

function when(value: string) {
  const seconds = Math.round((Date.now() - new Date(value).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || '?';

/** Portal department page: the private wall for members, or the public description for everyone else. */
export function DepartmentPage() {
  const { slug = '' } = useParams();
  const { user } = useAuth();
  const [access, setAccess] = useState<{
    key: string;
    value: WallAccess | null;
    failed: boolean;
  }>({ key: '', value: null, failed: false });
  const key = `${slug}:${user?.id ?? ''}`;

  useEffect(() => {
    if (!user) return;
    let active = true;
    getWallAccess({ kind: 'departments', ref: slug })
      .then((value) => {
        if (active) setAccess({ key, value, failed: false });
      })
      .catch(() => {
        if (active) setAccess({ key, value: null, failed: true });
      });
    return () => {
      active = false;
    };
  }, [slug, user, key]);

  if (access.key !== key) return <Loading>Loading the department…</Loading>;
  if (!access.value?.canView) return <GroupDetail kind="departments" />;
  return (
    <CommunityWall key={slug} target={{ kind: 'departments', ref: slug }} access={access.value} />
  );
}

/** Fired when someone joins or leaves a group, so the page can switch between the wall and the join card. */
export const groupMembershipChanged = 'group-membership-changed';

/** Portal group page: the group wall for members, otherwise the group's details with join or request to join. */
export function GroupPage() {
  const { slug = '' } = useParams();
  const { user } = useAuth();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{
    key: string;
    group: Group | null;
    access: WallAccess | null;
  }>({ key: '', group: null, access: null });
  const key = `${slug}:${user?.id ?? ''}:${attempt}`;

  useEffect(() => {
    const refresh = () => setAttempt((n) => n + 1);
    window.addEventListener(groupMembershipChanged, refresh);
    return () => window.removeEventListener(groupMembershipChanged, refresh);
  }, []);

  useEffect(() => {
    if (!user || !slug) return;
    let active = true;
    getGroup(slug)
      .then(async (group) => {
        const access = await getWallAccess({ kind: 'groups', ref: group.id });
        if (active) setState({ key, group, access });
      })
      .catch(() => {
        if (active) setState({ key, group: null, access: null });
      });
    return () => {
      active = false;
    };
  }, [user, slug, key]);

  if (!user) return <GroupDetail />;
  if (state.key !== key) return <Loading>Loading the group…</Loading>;
  if (!state.group || !state.access?.canView) return <GroupDetail />;
  const group = state.group;
  return (
    <CommunityWall
      key={group.id}
      target={{ kind: 'groups', ref: group.id }}
      access={state.access}
      info={{
        id: group.slug ?? group.id,
        name: group.name,
        tagline: group.tagline,
        image: group.image,
        hue: group.hue,
        leaderName: group.leader,
        joinAccess: group.access,
        allowRota: group.allowRota,
        isPrivate: group.isPrivate,
      }}
    />
  );
}

/** Header details for walls whose details come from elsewhere (groups). */
export type WallInfo = {
  id: string;
  name: string;
  tagline: string;
  image: string | null;
  hue: string | null;
  leaderName: string | null;
  memberCount?: number;
  joinAccess?: string;
  allowRota?: boolean;
  isPrivate?: boolean;
};

/** The private wall of a department or group. The Intercessors department also gets its prayer wall as a tab. */
export function CommunityWall({
  target,
  access,
  info,
  backTo,
}: {
  target: WallTarget;
  access: WallAccess;
  info?: WallInfo;
  backTo?: string;
}) {
  const department = target;
  const confirm = useConfirmation();
  const { user } = useAuth();
  const [detail, setDetail] = useState<DepartmentDetail | null>(null);
  const [threads, setThreads] = useState<WallThread[] | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      target.kind === 'departments'
        ? getDepartmentDetail(target.ref).catch(() => null)
        : Promise.resolve(null),
      getWallPosts(department),
    ])
      .then(([details, page]) => {
        if (!active) return;
        setDetail(details);
        setThreads(page.items);
        setNextCursor(page.nextCursor);
        setError(null);
      })
      .catch((failure: unknown) => {
        if (active) setError(message(failure, 'The wall could not be loaded.'));
      });
    return () => {
      active = false;
    };
  }, [department, target.kind, target.ref, attempt]);

  async function share(event: FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || busy) return;
    setBusy('post');
    try {
      const post = await createWallPost(department, content);
      setThreads((current) => [
        { ...post, replies: [], repliesNextCursor: null, replyCount: 0 },
        ...(current ?? []),
      ]);
      setDraft('');
    } catch (failure) {
      toast.error(message(failure, 'Your post could not be shared.'));
    } finally {
      setBusy(null);
    }
  }

  async function loadMore() {
    if (!nextCursor || busy) return;
    setBusy('more');
    try {
      const page = await getWallPosts(department, nextCursor);
      setThreads((current) => [
        ...(current ?? []),
        ...page.items.filter((item) => !current?.some((entry) => entry.id === item.id)),
      ]);
      setNextCursor(page.nextCursor);
    } catch (failure) {
      toast.error(message(failure, 'More posts could not be loaded.'));
    } finally {
      setBusy(null);
    }
  }

  async function remove(post: WallPost) {
    if (
      busy ||
      !(await confirm({
        message: post.parentId ? 'Delete this reply?' : 'Delete this post and its replies?',
        confirmLabel: 'Delete',
      }))
    )
      return;
    setBusy(post.id);
    try {
      await deleteWallPost(department, post.id);
      setThreads((current) =>
        post.parentId
          ? (current?.map((thread) =>
              thread.id === post.parentId
                ? {
                    ...thread,
                    replies: thread.replies.filter((reply) => reply.id !== post.id),
                    replyCount: Math.max(0, thread.replyCount - 1),
                  }
                : thread,
            ) ?? null)
          : (current?.filter((thread) => thread.id !== post.id) ?? null),
      );
      toast.success(post.parentId ? 'Reply deleted.' : 'Post deleted.');
    } catch (failure) {
      toast.error(message(failure, 'It could not be deleted.'));
    } finally {
      setBusy(null);
    }
  }

  function updateThread(id: string, change: (thread: WallThread) => WallThread) {
    setThreads(
      (current) => current?.map((thread) => (thread.id === id ? change(thread) : thread)) ?? null,
    );
  }

  const isGroup = target.kind === 'groups';
  const noun = isGroup ? 'group' : 'department';
  const members = detail?.members ?? [];
  const memberCount = detail ? members.length : info?.memberCount;
  const name = detail?.name ?? info?.name ?? (isGroup ? 'Group' : 'Department');
  const tagline = detail?.tagline ?? info?.tagline ?? '';
  const leaderName = detail?.leaderName ?? info?.leaderName ?? null;
  const isIntercessors = !isGroup && (detail?.slug ?? target.ref).toLowerCase() === 'intercessors';
  const [tab, setTab] = useState<TeamTab>('wall');
  const [action, setAction] = useState<TeamAction | null>(null);
  const teamId = isGroup ? target.ref : detail?.id;
  // Leaders and team admins plan the rota; admins who manage events can also add events here.
  const canManageEvents = access.canModerate || hasAdminScope(user, 'events:write');
  const canManageRota = access.canModerate || (access.isMember === true && isWorker(user));
  const rotaEnabled = !isGroup || Boolean(info?.allowRota);
  const activeTab = tab === 'rota' && !rotaEnabled ? 'wall' : tab;
  const actions: TeamAction[] = [
    ...(canManageEvents ? ['event' as const] : []),
    ...(canManageRota && rotaEnabled ? ['rota' as const] : []),
  ];
  // Only people in the team (and its leader or admins who run it) see who else is in it.
  const canSeeMembers = access.isMember !== false || access.canModerate;
  const [membersVersion, setMembersVersion] = useState(0);
  const groupMembers = useGroupMembers(
    isGroup && (activeTab === 'rota' || (activeTab === 'members' && canSeeMembers))
      ? target.ref
      : null,
    membersVersion,
  );
  const tabs: { key: TeamTab; label: string; icon: typeof Users }[] = [
    {
      key: 'wall',
      label: isGroup ? 'Group wall' : 'Department wall',
      icon: MessageCircle,
    },
    ...(isIntercessors ? [{ key: 'prayer' as const, label: 'Prayer wall', icon: HandHeart }] : []),
    { key: 'calendar', label: 'Calendar', icon: CalendarDays },
    ...(rotaEnabled ? [{ key: 'rota' as const, label: 'Rota', icon: ClipboardList }] : []),
    ...(canSeeMembers ? [{ key: 'members' as const, label: 'Members', icon: Users }] : []),
  ];
  return (
    <div className="dept-wall">
      <Link className="directory-back" to={backTo ?? `/portal/${target.kind}`}>
        <ArrowLeft size={15} aria-hidden="true" />
        All {target.kind}
      </Link>
      <header className="dept-wall-hero">
        <GroupCover
          group={{
            id: detail?.id ?? info?.id ?? target.ref,
            name,
            tagline,
            image: detail?.image ?? info?.image ?? '',
            hue: detail?.hue ?? info?.hue ?? '',
          }}
          className="dept-wall-cover"
        />
        <div className="dept-wall-intro">
          <p className="dept-wall-eyebrow">{isGroup ? 'Group' : 'Department'}</p>
          <h1>{name}</h1>
          {tagline && <p>{tagline}</p>}
          <div className="dept-wall-people">
            {members.length > 0 && (
              <span className="dept-wall-avatars" aria-hidden="true">
                {members.slice(0, 5).map((member) => (
                  <span key={member.id}>{initials(`${member.firstName} ${member.lastName}`)}</span>
                ))}
              </span>
            )}
            <span>
              <Users size={15} aria-hidden="true" />
              {memberCount !== undefined
                ? `${memberCount} ${memberCount === 1 ? 'member' : 'members'}`
                : 'Members only'}
              {leaderName ? ` · Led by ${leaderName}` : ''}
            </span>
          </div>
          {access.isMember === false &&
            !info?.isPrivate &&
            (isGroup
              ? joinMode(info?.joinAccess) !== 'none' && (
                  <div className="dept-wall-join">
                    <GroupMembership
                      id={target.ref}
                      access={joinMode(info?.joinAccess) === 'open' ? 'open' : 'closed'}
                      returnTo={`/portal/groups/${encodeURIComponent(info?.id ?? target.ref)}`}
                    />
                  </div>
                )
              : detail && (
                  <div className="dept-wall-join">
                    <DepartmentMembership
                      id={detail.id}
                      returnTo={`/portal/departments/${encodeURIComponent(detail.slug)}`}
                    />
                  </div>
                ))}
        </div>
        {actions.length > 0 && (
          <TeamActions
            actions={actions}
            onChoose={(choice) => {
              if (choice === 'rota') setTab('rota');
              setAction(choice);
            }}
          />
        )}
      </header>

      {teamId && (
        <DepartmentEvents
          kind={target.kind}
          id={teamId}
          canManage={canManageEvents}
          adding={action === 'event'}
          onAddingChange={(open) => setAction(open ? 'event' : null)}
        />
      )}

      <div className="dept-wall-tabs" role="tablist" aria-label={name}>
        {tabs.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              id={`team-tab-${item.key}`}
              aria-controls="team-panel"
              aria-label={item.label}
              title={item.label}
              aria-selected={activeTab === item.key}
              onClick={() => {
                setTab(item.key);
                if (item.key !== 'rota' && action === 'rota') setAction(null);
              }}
            >
              <Icon size={15} aria-hidden="true" />
              <span className="dept-wall-tab-label">{item.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'prayer' ? (
        <section
          className="dept-wall-feed"
          id="team-panel"
          role="tabpanel"
          aria-labelledby="team-tab-prayer"
        >
          <PrayerWall embedded />
        </section>
      ) : activeTab === 'calendar' ? (
        <section
          className="dept-wall-panel"
          id="team-panel"
          role="tabpanel"
          aria-labelledby="team-tab-calendar"
        >
          {teamId ? (
            <ChurchCalendar
              variant="portal"
              team={{ kind: isGroup ? 'group' : 'department', id: teamId }}
            />
          ) : (
            <Loading>Loading the calendar…</Loading>
          )}
        </section>
      ) : activeTab === 'members' && canSeeMembers ? (
        <section
          className="dept-wall-panel"
          id="team-panel"
          role="tabpanel"
          aria-labelledby="team-tab-members"
        >
          {isGroup && !groupMembers ? (
            <Loading>Loading members…</Loading>
          ) : (
            <TeamMembers
              members={isGroup ? (groupMembers ?? []) : members}
              leaderName={leaderName}
              noun={noun}
            />
          )}
        </section>
      ) : activeTab === 'rota' ? (
        <section
          className="dept-wall-panel"
          id="team-panel"
          role="tabpanel"
          aria-labelledby="team-tab-rota"
        >
          {!teamId || (isGroup && !groupMembers) ? (
            <Loading>Loading the rota…</Loading>
          ) : (
            <DepartmentRoster
              team={{ kind: target.kind, id: teamId }}
              members={isGroup ? (groupMembers ?? []) : (detail?.members ?? [])}
              canManage={canManageRota}
              canDelete={access.canModerate}
              editing={action === 'rota'}
              onEditingChange={(open) => setAction(open ? 'rota' : null)}
            />
          )}
        </section>
      ) : (
        <section
          className="dept-wall-feed"
          id="team-panel"
          role="tabpanel"
          aria-labelledby="team-tab-wall"
        >
          {!isGroup && access.canModerate && detail && (
            <div className="dept-wall-requests">
              <DepartmentRequests departmentId={detail.id} />
            </div>
          )}
          {isGroup && access.canModerate && (
            <div className="dept-wall-requests">
              <DepartmentRequests kind="groups" departmentId={target.ref} />
            </div>
          )}
          {isGroup && info?.isPrivate && access.canModerate && (
            <PrivateGroupMemberAdder
              groupId={target.ref}
              onAdded={() => setMembersVersion((n) => n + 1)}
            />
          )}
          <h2 id="dept-wall-title" className="sr-only">
            {isGroup ? 'Group wall' : 'Department wall'}
          </h2>
          <p className="dept-wall-note">
            {isGroup && access.isOpen
              ? `This is an open group, so anyone in the church can read these posts. Only members can post.`
              : `Only members of this ${noun} can see these posts.`}
          </p>
          {access.canPost ? (
            <form
              className="dept-wall-composer"
              onSubmit={(event) => {
                void share(event);
              }}
            >
              <label className="sr-only" htmlFor="dept-wall-post">
                Share with your {noun}
              </label>
              <textarea
                id="dept-wall-post"
                rows={draft ? 3 : 2}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder={
                  isGroup
                    ? 'Share an update or encouragement with the group…'
                    : 'Share an update, rota change or encouragement with the team…'
                }
              />
              <button
                className="btn btn-small"
                type="submit"
                disabled={!draft.trim() || busy === 'post'}
              >
                <Send size={15} aria-hidden="true" />
                {busy === 'post' ? 'Posting…' : 'Post'}
              </button>
            </form>
          ) : (
            <p className="dept-wall-note">
              You can read this wall.{' '}
              {isGroup ? 'Join the group to post.' : 'Only department members can post.'}
            </p>
          )}

          {error ? (
            <div className="dept-wall-empty" role="alert">
              <p>{error}</p>
              <button
                className="btn btn-small"
                type="button"
                onClick={() => {
                  setError(null);
                  setAttempt((n) => n + 1);
                }}
              >
                Try again
              </button>
            </div>
          ) : !threads ? (
            <Loading>Loading posts…</Loading>
          ) : threads.length === 0 ? (
            <div className="dept-wall-empty">
              <h3>No posts yet</h3>
              <p>
                {access.canPost
                  ? 'Start the conversation with your team.'
                  : 'Posts from the team will appear here.'}
              </p>
            </div>
          ) : (
            <ol className="dept-wall-list">
              {threads.map((thread) => (
                <WallThreadItem
                  key={thread.id}
                  department={department}
                  thread={thread}
                  canPost={access.canPost}
                  busy={busy}
                  onDelete={(post) => {
                    void remove(post);
                  }}
                  onChange={(change) => updateThread(thread.id, change)}
                  onBlocked={() => setAttempt((n) => n + 1)}
                />
              ))}
            </ol>
          )}
          {threads && nextCursor && (
            <button
              className="dept-wall-more"
              type="button"
              disabled={busy === 'more'}
              onClick={() => {
                void loadMore();
              }}
            >
              {busy === 'more' ? 'Loading…' : 'Load more posts'}
            </button>
          )}
        </section>
      )}
    </div>
  );
}

/** Everyone in the team, for its members to see. Each name opens their profile. */
function TeamMembers({
  members,
  leaderName,
  noun,
}: {
  members: {
    id: string;
    firstName: string;
    lastName: string;
    photoUrl?: string | null;
  }[];
  leaderName: string | null;
  noun: string;
}) {
  const sorted = [...members].sort((a, b) =>
    `${a.firstName} ${a.lastName}`.localeCompare(`${b.firstName} ${b.lastName}`),
  );
  if (!sorted.length) return <p className="dept-wall-note">No one is in this {noun} yet.</p>;
  return (
    <div className="team-members">
      <p className="dept-wall-note">
        {sorted.length} {sorted.length === 1 ? 'member' : 'members'}. Only people in this {noun} can
        see this list.
      </p>
      <ul className="team-members-list">
        {sorted.map((member) => {
          const name = `${member.firstName} ${member.lastName}`;
          return (
            <li key={member.id}>
              <Link to={`/portal/people/${encodeURIComponent(member.id)}`}>
                <Avatar className="dept-wall-avatar" name={name} photoUrl={member.photoUrl} />
                <span>
                  <strong>{name}</strong>
                  {leaderName && leaderName.trim().toLowerCase() === name.toLowerCase() && (
                    <small>Leader</small>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

type TeamTab = 'wall' | 'prayer' | 'calendar' | 'rota' | 'members';

/** A group's members, for putting them on its rota. Departments include theirs in their details. */
function useGroupMembers(groupId: string | null, version: number) {
  const [state, setState] = useState<{
    id: string;
    members: { id: string; firstName: string; lastName: string }[];
  } | null>(null);
  useEffect(() => {
    if (!groupId) return;
    let active = true;
    listGroupMembers(groupId)
      .then((people) => {
        if (active)
          setState({
            id: groupId,
            members: people.map((person) => person.member),
          });
      })
      .catch(() => {
        if (active) setState({ id: groupId, members: [] });
      });
    return () => {
      active = false;
    };
  }, [groupId, version]);
  return groupId && state?.id === groupId ? state.members : null;
}

function PrivateGroupMemberAdder({ groupId, onAdded }: { groupId: string; onAdded: () => void }) {
  const [member, setMember] = useState<MemberOption | null>(null);
  const [busy, setBusy] = useState(false);
  async function add() {
    if (!member || busy) return;
    setBusy(true);
    try {
      await addGroupMember(groupId, member.id);
      toast.success(`${member.name} was added to the group.`);
      setMember(null);
      onAdded();
    } catch (failure) {
      toast.error(message(failure, 'Could not add the member.'));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="dept-wall-requests" aria-labelledby="private-group-add-label">
      <h3 id="private-group-add-label">Add a member</h3>
      <MemberSelect
        value={member}
        onChange={setMember}
        labelledBy="private-group-add-label"
        disabled={busy}
      />
      <button
        className="btn btn-small"
        type="button"
        disabled={!member || busy}
        onClick={() => {
          void add();
        }}
      >
        Add member
      </button>
    </section>
  );
}

function PostBody({
  post,
  busy,
  onDelete,
  reportKind,
  onBlocked,
}: {
  post: WallPost;
  busy: string | null;
  onDelete: (post: WallPost) => void;
  reportKind: 'GROUP_POST' | 'DEPARTMENT_POST';
  onBlocked: () => void;
}) {
  return (
    <>
      <Avatar
        className="dept-wall-avatar"
        name={post.author.name}
        photoUrl={post.author.photoUrl}
      />
      <div className="dept-wall-post-main">
        <p className="dept-wall-byline">
          <strong>{post.author.name}</strong>
          <time dateTime={post.createdAt}>{when(post.createdAt)}</time>
        </p>
        <p className="dept-wall-content">{post.content}</p>
      </div>
      {!post.isOwner && (
        <ReportButton
          kind={reportKind}
          id={post.id}
          author={{ memberId: post.author.id, displayName: post.author.name }}
          onBlocked={onBlocked}
        />
      )}
      {post.canDelete && (
        <button
          className="dept-wall-delete"
          type="button"
          aria-label={post.parentId ? 'Delete reply' : 'Delete post'}
          title={post.parentId ? 'Delete reply' : 'Delete post'}
          disabled={busy === post.id}
          onClick={() => onDelete(post)}
        >
          <Trash2 size={15} aria-hidden="true" />
        </button>
      )}
    </>
  );
}

function WallThreadItem({
  department,
  thread,
  canPost,
  busy,
  onDelete,
  onChange,
  onBlocked,
}: {
  department: WallTarget;
  thread: WallThread;
  canPost: boolean;
  busy: string | null;
  onDelete: (post: WallPost) => void;
  onChange: (change: (thread: WallThread) => WallThread) => void;
  onBlocked: () => void;
}) {
  const reportKind = department.kind === 'groups' ? 'GROUP_POST' : 'DEPARTMENT_POST';
  const [replying, setReplying] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(false);
  const hidden = thread.replyCount - thread.replies.length;

  async function send(event: FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || sending) return;
    setSending(true);
    try {
      const reply = await replyToWallPost(department, thread.id, content);
      onChange((current) => ({
        ...current,
        replies: [...current.replies, reply],
        replyCount: current.replyCount + 1,
      }));
      setDraft('');
    } catch (failure) {
      toast.error(message(failure, 'Your reply could not be sent.'));
    } finally {
      setSending(false);
    }
  }

  async function more() {
    if (loading || !thread.repliesNextCursor) return;
    setLoading(true);
    try {
      const page = await getWallReplies(department, thread.id, thread.repliesNextCursor);
      onChange((current) => ({
        ...current,
        replies: [
          ...current.replies,
          ...page.items.filter((item) => !current.replies.some((reply) => reply.id === item.id)),
        ],
        repliesNextCursor: page.nextCursor,
      }));
    } catch (failure) {
      toast.error(message(failure, 'Replies could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <li className="dept-wall-thread">
      <article className="dept-wall-post">
        <PostBody
          post={thread}
          busy={busy}
          onDelete={onDelete}
          reportKind={reportKind}
          onBlocked={onBlocked}
        />
      </article>
      {(thread.replies.length > 0 || hidden > 0) && (
        <ul className="dept-wall-replies">
          {thread.replies.map((reply) => (
            <li key={reply.id} className="dept-wall-post is-reply">
              <PostBody
                post={reply}
                busy={busy}
                onDelete={onDelete}
                reportKind={reportKind}
                onBlocked={onBlocked}
              />
            </li>
          ))}
          {hidden > 0 && thread.repliesNextCursor && (
            <li>
              <button
                className="dept-wall-link"
                type="button"
                disabled={loading}
                onClick={() => {
                  void more();
                }}
              >
                {loading ? 'Loading…' : `View ${hidden} more ${hidden === 1 ? 'reply' : 'replies'}`}
              </button>
            </li>
          )}
        </ul>
      )}
      {canPost &&
        (replying ? (
          <form
            className="dept-wall-reply-form"
            onSubmit={(event) => {
              void send(event);
            }}
          >
            <label className="sr-only" htmlFor={`reply-${thread.id}`}>
              Reply to {thread.author.name}
            </label>
            <textarea
              id={`reply-${thread.id}`}
              rows={1}
              value={draft}
              autoFocus
              placeholder="Write a reply…"
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <button type="submit" aria-label="Send reply" disabled={!draft.trim() || sending}>
              <Send size={15} aria-hidden="true" />
            </button>
          </form>
        ) : (
          <button
            className="dept-wall-link dept-wall-reply-toggle"
            type="button"
            onClick={() => setReplying(true)}
          >
            <MessageCircle size={15} aria-hidden="true" />
            Reply
          </button>
        ))}
    </li>
  );
}
