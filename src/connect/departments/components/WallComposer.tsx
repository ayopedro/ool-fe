import { Send } from 'lucide-react';
import type { WallPosts } from '../useWallPosts';

type Props = { posts: WallPosts; isGroup: boolean; noun: string };

/** The box for posting to a team's wall. */
export function WallComposer({ posts, isGroup, noun }: Props) {
  const { draft, setDraft, busy } = posts;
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
      <button className="btn btn-small" type="submit" disabled={!draft.trim() || busy === 'post'}>
        <Send size={15} aria-hidden="true" />
        {busy === 'post' ? 'Posting…' : 'Post'}
      </button>
    </form>
  );
}
