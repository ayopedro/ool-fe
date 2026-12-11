import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { Send } from 'lucide-react';
import { errorMessage } from '../../../common/lib/errors';
import {
  type WallPost,
  type WallTarget,
  type WallThread,
  replyToWallPost,
} from '../../../common/departments/wall';

export function WallReplyForm({
  department,
  thread,
  onReply,
}: {
  department: WallTarget;
  thread: WallThread;
  onReply: (reply: WallPost) => void;
}) {
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);

  async function send(event: FormEvent) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || sending) return;
    setSending(true);
    try {
      const reply = await replyToWallPost(department, thread.id, content);
      onReply(reply);
      setDraft('');
    } catch (failure) {
      toast.error(errorMessage(failure, 'Your reply could not be sent.'));
    } finally {
      setSending(false);
    }
  }

  return (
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
  );
}
