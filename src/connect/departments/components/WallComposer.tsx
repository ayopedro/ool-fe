import { Send } from 'lucide-react';
import type { WallPosts } from '../useWallPosts';
import { PhotoButton, PickedPhotos } from '../../../common/community/photos/PhotoPicker';

type Props = { posts: WallPosts; isGroup: boolean; noun: string };

/** The box for posting to a team's wall. */
export function WallComposer({ posts, isGroup, noun }: Props) {
  const { draft, setDraft, busy, photos } = posts;
  const empty = !draft.trim() && !photos.photos.length;
  return (
    <form
      className="dept-wall-composer"
      onSubmit={(event) => {
        void posts.share(event);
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
      <PickedPhotos photos={photos} />
      <div className="dept-wall-composer-actions">
        <PhotoButton photos={photos} />
        <button
          className="btn btn-small"
          type="submit"
          disabled={empty || !photos.ready || busy === 'post'}
        >
          <Send size={16} aria-hidden="true" />
          {busy === 'post' ? 'Posting…' : photos.uploading ? 'Uploading…' : 'Post'}
        </button>
      </div>
    </form>
  );
}
