import { useState, type FormEvent } from 'react';
import { type QuestionAudience, askQuestion, AUDIENCE_LABELS } from '../api/questions';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import { UserRound, BookOpen, Send } from 'lucide-react';

export function AskForm({ signedIn, onSent }: { signedIn: boolean; onSent: () => void }) {
  const [audience, setAudience] = useState<QuestionAudience>('PASTOR');
  const [question, setQuestion] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function send(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (question.trim().length < 5) {
      toast.error('Write your question first.');
      return;
    }
    setBusy(true);
    try {
      await askQuestion(
        signedIn
          ? { audience, question: question.trim(), anonymous }
          : {
              audience,
              question: question.trim(),
              name: name.trim() || undefined,
              email: email.trim() || undefined,
            },
      );
      setSent(true);
      setQuestion('');
      onSent();
    } catch (failure) {
      toast.error(errorMessage(failure, 'Your question could not be sent.'));
    } finally {
      setBusy(false);
    }
  }

  if (sent)
    return (
      <section className="ask-card ask-sent" role="status">
        <h2>Thank you. Your question has been sent.</h2>
        <p>
          {signedIn
            ? 'You’ll get a notification when it’s answered, and you can see it below.'
            : email
              ? 'We’ll email you when it’s answered.'
              : 'As you didn’t leave an email, look out for it on this page if the church shares the answer.'}
        </p>
        <button className="btn btn-small btn-ghost" type="button" onClick={() => setSent(false)}>
          Ask another question
        </button>
      </section>
    );

  return (
    <form
      className="ask-card"
      onSubmit={(event) => {
        void send(event);
      }}
    >
      <fieldset className="ask-audience">
        <legend>Who is your question for?</legend>
        {(['PASTOR', 'SUNDAY_SCHOOL'] as const).map((value) => (
          <label key={value} className={audience === value ? 'is-chosen' : undefined}>
            <input
              type="radio"
              name="audience"
              value={value}
              checked={audience === value}
              onChange={() => setAudience(value)}
            />
            {value === 'PASTOR' ? (
              <UserRound size={20} aria-hidden="true" />
            ) : (
              <BookOpen size={20} aria-hidden="true" />
            )}
            <span>
              <strong>{AUDIENCE_LABELS[value]}</strong>
              <small>
                {value === 'PASTOR'
                  ? 'Personal, pastoral or faith questions. Kept private.'
                  : 'Questions about the Bible and Sunday school lessons.'}
              </small>
            </span>
          </label>
        ))}
      </fieldset>
      <label className="ask-field">
        Your question
        <textarea
          rows={5}
          maxLength={3000}
          required
          value={question}
          placeholder="Ask anything. There are no silly questions."
          onChange={(event) => setQuestion(event.target.value)}
        />
      </label>
      {signedIn ? (
        <label className="ask-check">
          <input
            type="checkbox"
            checked={anonymous}
            onChange={(event) => setAnonymous(event.target.checked)}
          />
          <span>
            <strong>Ask anonymously</strong>
            <small>
              Those answering won&rsquo;t see your name. You&rsquo;ll still get the answer.
            </small>
          </span>
        </label>
      ) : (
        <div className="ask-visitor">
          <label className="ask-field">
            Your name <span className="ask-optional">Optional</span>
            <input
              placeholder="e.g. Mary Hart"
              value={name}
              maxLength={120}
              autoComplete="name"
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label className="ask-field">
            Email for a reply <span className="ask-optional">Optional</span>
            <input
              placeholder="you@example.com"
              type="email"
              value={email}
              maxLength={254}
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <p className="ask-note">
            Leave both empty to ask anonymously. Without an email we can&rsquo;t reply to you
            directly.
          </p>
        </div>
      )}
      <button className="btn" type="submit" disabled={busy}>
        <Send size={16} aria-hidden="true" />
        {busy ? 'Sending…' : 'Send my question'}
      </button>
    </form>
  );
}
