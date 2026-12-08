import { useState, type FormEvent } from 'react';
import './PreviewInteractions.css';

export function PreviewComposer({
  label,
  messages,
  onAdd,
}: {
  label: string;
  messages: string[];
  onAdd: (message: string) => void;
}) {
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft.trim();
    if (!message) {
      setError('Write a message before adding it to the preview.');
      return;
    }
    onAdd(message);
    setDraft('');
    setError('');
  }

  return (
    <div className="preview-conversation">
      <p className="preview-conversation-notice">
        Preview only: messages are not sent or shared and disappear when you leave this page. Don’t
        enter personal information.
      </p>
      {messages.map((message, index) => (
        <p className="preview-message" key={index}>
          <strong>You · preview</strong>
          <span>{message}</span>
        </p>
      ))}
      <form className="preview-composer" onSubmit={submit}>
        <label>
          {label}
          <textarea
            value={draft}
            onChange={(event) => {
              setDraft(event.target.value);
              setError('');
            }}
            rows={3}
            maxLength={500}
            placeholder="Write a sample message..."
          />
        </label>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button type="submit">Add to preview</button>
      </form>
    </div>
  );
}
