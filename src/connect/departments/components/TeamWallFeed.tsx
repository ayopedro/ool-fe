import { Loading } from '../../../common/components/Loading';
import type { Team } from '../useTeam';
import type { WallPosts } from '../useWallPosts';
import { DepartmentRequests } from '../../../common/departments/components/DepartmentRequests';
import { PrivateGroupMemberAdder } from './PrivateGroupMemberAdder';
import { WallComposer } from './WallComposer';
import { WallThreadItem } from './WallThreadItem';

/** The wall tab: join requests for leaders, the composer and the posts. */
export function TeamWallFeed({ team, posts }: { team: Team; posts: WallPosts }) {
  const { target, access, info, detail, isGroup, noun } = team;
  const { threads, error, busy } = posts;
  return (
    <section
      className="dept-wall-feed"
      id="team-panel"
      role="tabpanel"
      aria-labelledby="team-tab-wall"
    >
      {!isGroup && team.canReviewRequests && detail && (
        <div className="dept-wall-requests">
          <DepartmentRequests departmentId={detail.id} />
        </div>
      )}
      {isGroup && team.canReviewRequests && (
        <div className="dept-wall-requests">
          <DepartmentRequests kind="groups" departmentId={target.ref} />
        </div>
      )}
      {isGroup && info?.isPrivate && team.canManage && (
        <PrivateGroupMemberAdder groupId={target.ref} onAdded={team.membersChanged} />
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
        <WallComposer posts={posts} isGroup={isGroup} noun={noun} />
      ) : (
        <p className="dept-wall-note">
          You can read this wall.{' '}
          {isGroup ? 'Join the group to post.' : 'Only department members can post.'}
        </p>
      )}

      {error ? (
        <div className="dept-wall-empty" role="alert">
          <p>{error}</p>
          <button className="btn btn-small" type="button" onClick={posts.reload}>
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
              department={target}
              thread={thread}
              canPost={access.canPost}
              busy={busy}
              onDelete={(post) => {
                void posts.remove(post);
              }}
              onChange={(change) => posts.updateThread(thread.id, change)}
              onBlocked={posts.reload}
            />
          ))}
        </ol>
      )}
      {threads && posts.hasMore && (
        <button
          className="dept-wall-more"
          type="button"
          disabled={busy === 'more'}
          onClick={() => {
            void posts.loadMore();
          }}
        >
          {busy === 'more' ? 'Loading…' : 'Load more posts'}
        </button>
      )}
    </section>
  );
}
