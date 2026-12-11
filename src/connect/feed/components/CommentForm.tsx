import type { RefObject } from 'react';
import { Send } from 'lucide-react';
import { useAuth } from '../../../common/auth/useAuth';
import { Avatar } from '../../components/Avatar';
import { COMMENT_MAX_LENGTH, type FeedItem } from '../api/feed';
import type { CommentThreadState } from '../useCommentThread';
import { MentionTextarea } from './MentionField';

type Props = {
  item: Pick<FeedItem, 'type' | 'sourceId'>;
  thread: CommentThreadState;
  viewerInitial: string;
  input: RefObject<HTMLTextAreaElement | null>;
};

/** The box for writing a comment; Enter posts it, Shift+Enter starts a new line. */
export function CommentForm({ item, thread, viewerInitial, input }: Props) {
  const { user } = useAuth();
  const { draft, busy, comments } = thread;
  const id = `comment-${item.type}-${item.sourceId}`;
  return (
    <form
      className="comment-form"
      onSubmit={(event) => {
        void thread.submit(event);
      }}
    >
      <Avatar
        className="comment-avatar"
        name={viewerInitial}
        photoUrl={user?.profile?.photoUrl}
        initials={viewerInitial}
      />
      <label className="sr-only" htmlFor={id}>
        Write a comment
      </label>
      <MentionTextarea
        textareaRef={input}
        placement="above"
        wrapperClassName="comment-input"
        id={id}
        rows={1}
        maxLength={COMMENT_MAX_LENGTH}
        value={draft}
        mentions={thread.mentions}
        onMentionsChange={thread.setMentions}
        placeholder={
          comments?.length ? 'Comment, or @mention someone…' : 'Be the first to comment…'
        }
        onValueChange={(value, element) => {
          thread.setDraft(value);
          element.style.height = 'auto';
          element.style.height = `${Math.min(element.scrollHeight, 160)}px`;
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            event.currentTarget.form?.requestSubmit();
          }
        }}
      />
      <button type="submit" aria-label="Post comment" disabled={!draft.trim() || busy === 'send'}>
        <Send size={16} aria-hidden="true" />
      </button>
    </form>
  );
}
