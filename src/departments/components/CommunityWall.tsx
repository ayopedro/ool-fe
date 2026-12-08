import {
  type WallTarget,
  type WallAccess,
  getDepartmentDetail,
  getWallPosts,
  type WallThread,
  createWallPost,
  type WallPost,
  deleteWallPost,
} from '../wall';
import { useConfirmation } from '../../components/useConfirmation';
import { useAuth } from '../../auth/useAuth';
import { useQuery } from '@tanstack/react-query';
import { usePagedList } from '../../hooks/usePagedList';
import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import { type TeamTab, TeamMembers } from './TeamMembers';
import { type TeamAction, TeamActions } from './TeamActions';
import { hasAdminScope, isWorker } from '../../auth/permissions';
import { useGroupMembers } from '../queries';
import {
  Users,
  MessageCircle,
  HandHeart,
  CalendarDays,
  ClipboardList,
  ArrowLeft,
  Send,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { GroupCover } from '../../groups/components/GroupCard';
import { initials } from '../wallFormat';
import { joinMode } from '../../content/groupAccess';
import { GroupMembership, DepartmentMembership } from '../../groups/components/MembershipActions';
import { DepartmentEvents } from './DepartmentEvents';
import { PrayerWall } from '../../prayer/pages/PrayerWall';
import { ChurchCalendar } from '../../calendar/components/ChurchCalendar';
import { Loading } from '../../components/Loading';
import { DepartmentRoster } from './DepartmentRoster';
import { DepartmentRequests } from './DepartmentRequests';
import { PrivateGroupMemberAdder } from './PrivateGroupMemberAdder';
import { WallThreadItem } from './WallThreadItem';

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
  const { data: detail = null } = useQuery({
    queryKey: ['departments', target.ref, 'detail'],
    enabled: target.kind === 'departments',
    // The wall still works without the member list.
    queryFn: () => getDepartmentDetail(target.ref).catch(() => null),
  });
  const wall = usePagedList(
    ['wall', target.kind, target.ref],
    (cursor: string | null) => getWallPosts(department, cursor ?? undefined),
    (page) => page.nextCursor,
    'The wall could not be loaded.',
  );
  const threads = wall.items;
  const { error } = wall;
  const setThreads = (update: (current: WallThread[]) => WallThread[]) => wall.setItems(update);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  async function share(event: FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || busy) return;
    setBusy('post');
    try {
      const post = await createWallPost(department, content);
      setThreads((current) => [
        { ...post, replies: [], repliesNextCursor: null, replyCount: 0 },
        ...current,
      ]);
      setDraft('');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Your post could not be shared.'));
    } finally {
      setBusy(null);
    }
  }

  async function loadMore() {
    if (!wall.hasMore || busy) return;
    setBusy('more');
    const failure = await wall.loadMore('More posts could not be loaded.');
    if (failure) toast.error(failure);
    setBusy(null);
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
          ? current.map((thread) =>
              thread.id === post.parentId
                ? {
                    ...thread,
                    replies: thread.replies.filter((reply) => reply.id !== post.id),
                    replyCount: Math.max(0, thread.replyCount - 1),
                  }
                : thread,
            )
          : current.filter((thread) => thread.id !== post.id),
      );
      toast.success(post.parentId ? 'Reply deleted.' : 'Post deleted.');
    } catch (failure) {
      toast.error(errorMessage(failure, 'It could not be deleted.'));
    } finally {
      setBusy(null);
    }
  }

  function updateThread(id: string, change: (thread: WallThread) => WallThread) {
    setThreads((current) => current.map((thread) => (thread.id === id ? change(thread) : thread)));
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
    { key: 'wall', label: isGroup ? 'Group wall' : 'Department wall', icon: MessageCircle },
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
              <button className="btn btn-small" type="button" onClick={wall.reload}>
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
                  onBlocked={wall.reload}
                />
              ))}
            </ol>
          )}
          {threads && wall.hasMore && (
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
