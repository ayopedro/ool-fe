import { useAuth } from '../../auth/useAuth';
import { Loading } from '../../components/Loading';
import type { FellowshipPost } from '../api/types';
import { useFellowshipWall } from '../useFellowshipWall';
import { FellowshipWallPost } from './FellowshipWallPost';
import { PostComposer } from './PostComposer';

/** The fellowship's public wall. Approved members post and reply; the author, leader and managers can delete. */
export function FellowshipWall({
  fellowshipId,
  canPost,
  canModerate,
}: {
  fellowshipId: string;
  canPost: boolean;
  canModerate: boolean;
}) {
  const { user } = useAuth();
  const wall = useFellowshipWall(fellowshipId);
  const { posts, loading, error } = wall;
  const canDelete = (post: FellowshipPost) =>
    Boolean(user && (post.author.id === user.id || canModerate));

  return (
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
          draft={wall.postBody}
          onDraftChange={wall.setPostBody}
          onShare={wall.submitPost}
          busy={wall.postBusy}
        />
      ) : (
        <p className="fellowship-posting-note">
          {user
            ? 'Only approved members can post or reply.'
            : 'Posts are public. Sign in and request membership to join the conversation.'}
        </p>
      )}
      {wall.actionError && (
        <p className="fellowship-error" role="alert">
          {wall.actionError}
        </p>
      )}
      {loading && <Loading>Loading the wall…</Loading>}
      {error && (
        <div className="fellowship-message fellowship-message-error" role="alert">
          <p>{error}</p>
          <button className="btn btn-small" type="button" onClick={wall.reload}>
            Try again
          </button>
        </div>
      )}
      {!loading && !error && posts.length === 0 && (
        <p className="fellowship-empty-wall">
          There are no posts yet. {canPost ? 'Start the conversation.' : 'Check back for updates.'}
        </p>
      )}
      {!loading && !error && posts.length > 0 && (
        <div className="fellowship-post-list">
          {posts.map((post) => (
            <FellowshipWallPost
              key={post.id}
              post={post}
              wall={wall}
              canPost={canPost}
              canDelete={canDelete}
            />
          ))}
        </div>
      )}
      {!error && wall.hasMore && (
        <button
          className="btn btn-ghost"
          type="button"
          disabled={wall.loadingMore}
          onClick={() => {
            void wall.loadMorePosts();
          }}
        >
          {wall.loadingMore ? 'Loading…' : 'Load more posts'}
        </button>
      )}
    </section>
  );
}
