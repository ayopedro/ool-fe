import type { ReactNode } from 'react';
import { useAuth } from '../../auth/useAuth';
import { Loading } from '../../components/Loading';
import type { FellowshipPost } from '../api/types';
import { useFellowshipWall } from '../useFellowshipWall';
import { FellowshipWallPost } from './FellowshipWallPost';
import { PostComposer } from './PostComposer';
import { usePostPhotos } from '../../community/photos/postPhotos';
import { EmptyState, ErrorState } from '../../components/StateMessage';

/** The fellowship's public wall. Approved members post and reply; the author, leader and managers can delete. */
export function FellowshipWall({
  fellowshipId,
  canPost,
  canModerate,
  reactions,
}: {
  fellowshipId: string;
  canPost: boolean;
  canModerate: boolean;
  /** Reactions under each top-level post, for the fellowship's members. */
  reactions?: (post: FellowshipPost) => ReactNode;
}) {
  const { user } = useAuth();
  const wall = useFellowshipWall(fellowshipId);
  const photos = usePostPhotos();
  const { posts, loading, error } = wall;
  const canDelete = (post: FellowshipPost) =>
    Boolean(user && (post.author.id === user.id || canModerate));

  return (
    <section className="fellowship-wall" aria-label="Fellowship wall">
      {canPost ? (
        <PostComposer
          id="fellowship-post"
          draft={wall.postBody}
          onDraftChange={wall.setPostBody}
          onShare={(content, images) => wall.submitPost(content, undefined, images)}
          busy={wall.postBusy}
          photos={photos}
        />
      ) : (
        <p className="fellowship-posting-note">Only approved members can post or reply.</p>
      )}
      {wall.actionError && (
        <p className="fellowship-error" role="alert">
          {wall.actionError}
        </p>
      )}
      {loading && <Loading>Loading the wall…</Loading>}
      {error && <ErrorState onRetry={wall.reload}>{error}</ErrorState>}
      {!loading && !error && posts.length === 0 && (
        <EmptyState size="inline">
          There are no posts yet. {canPost ? 'Start the conversation.' : 'Check back for updates.'}
        </EmptyState>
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
              reactions={reactions}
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
