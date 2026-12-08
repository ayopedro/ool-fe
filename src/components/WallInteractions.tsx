import { useState } from 'react';
import { PreviewComposer } from './PreviewComposer';
import { PreviewReactions } from './PreviewReactions';

export function WallInteractions({
  celebration,
  reaction,
  onReaction,
  messages,
  onAddMessage,
}: {
  celebration: boolean;
  reaction: string | null;
  onReaction: (reaction: string | null) => void;
  messages: string[];
  onAddMessage: (message: string) => void;
}) {
  const [replyOpen, setReplyOpen] = useState(false);
  const reactions = celebration
    ? [
        { emoji: '🎉', label: 'Celebrate' },
        { emoji: '❤️', label: 'Love' },
      ]
    : [
        { emoji: '❤️', label: 'Love' },
        { emoji: '🙌', label: 'Amen' },
      ];
  return (
    <>
      <div className="wall-interactions">
        <PreviewReactions reactions={reactions} selected={reaction} onChange={onReaction} />
        <button
          className="preview-reply-toggle"
          type="button"
          aria-expanded={replyOpen}
          onClick={() => setReplyOpen(!replyOpen)}
        >
          {replyOpen ? 'Close replies' : '💬 Reply'}
        </button>
      </div>
      {replyOpen && <PreviewComposer label="Your reply" messages={messages} onAdd={onAddMessage} />}
    </>
  );
}
