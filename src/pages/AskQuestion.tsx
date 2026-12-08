import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { toast } from 'sonner';
import {
  BookOpen,
  ChevronDown,
  HelpCircle,
  MessageCircleQuestion,
  Send,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { Loading } from '../components/Loading';
import { Pagination } from '../components/Pagination';
import { askQuestion, AUDIENCE_LABELS, getMyQuestions, getPublished } from '../questions/api';
import type { MyQuestion, Page, PublishedQuestion, QuestionAudience } from '../questions/api';
import '../questions/Questions.css';

function message(failure: unknown, fallback: string) {
  return failure instanceof Error ? failure.message : fallback;
}

const dateLabel = (value: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));

/**
 * Ask the pastor or the Sunday school a question. Open to everyone; members can ask anonymously,
 * visitors can leave a name and email for a reply. Answered questions the church chose to share
 * are listed below.
 */
export function AskQuestion({ variant = 'public' }: { variant?: 'public' | 'portal' }) {
  const { user } = useAuth();
  const signedIn = Boolean(user);
  const [sentVersion, setSentVersion] = useState(0);
  return (
    <div className={variant === 'portal' ? 'ask-page is-portal' : 'ask-page'}>
      {variant === 'public' ? (
        <div className="church-page-hero" data-eyebrow="Question bank">
          <h1>Ask a question.</h1>
          <p>
            About the Bible, faith or life. Ask the pastor, or the Sunday school teachers, and we’ll
            do our best to answer.
          </p>
        </div>
      ) : (
        <header className="ask-head">
          <p className="ask-eyebrow">
            <MessageCircleQuestion size={16} aria-hidden="true" />
            Question bank
          </p>
          <h1>Ask a question</h1>
          <p>About the Bible, faith or life. Ask the pastor, or the Sunday school teachers.</p>
        </header>
      )}
      <div className={variant === 'public' ? 'section ask-body' : 'ask-body'}>
        <AskForm signedIn={signedIn} onSent={() => setSentVersion((n) => n + 1)} />
        {signedIn && <MyQuestions key={sentVersion} />}
        <PublishedAnswers />
      </div>
    </div>
  );
}

function AskForm({ signedIn, onSent }: { signedIn: boolean; onSent: () => void }) {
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
      toast.error(message(failure, 'Your question could not be sent.'));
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
              <UserRound size={18} aria-hidden="true" />
            ) : (
              <BookOpen size={18} aria-hidden="true" />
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
            <small>Those answering won’t see your name. You’ll still get the answer.</small>
          </span>
        </label>
      ) : (
        <div className="ask-visitor">
          <label className="ask-field">
            Your name <span className="ask-optional">Optional</span>
            <input
              value={name}
              maxLength={120}
              autoComplete="name"
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label className="ask-field">
            Email for a reply <span className="ask-optional">Optional</span>
            <input
              type="email"
              value={email}
              maxLength={254}
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <p className="ask-note">
            Leave both empty to ask anonymously. Without an email we can’t reply to you directly.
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

function MyQuestions() {
  const [questions, setQuestions] = useState<MyQuestion[] | null>(null);
  useEffect(() => {
    let active = true;
    getMyQuestions()
      .then((value) => {
        if (active) setQuestions(value);
      })
      .catch(() => {
        if (active) setQuestions([]);
      });
    return () => {
      active = false;
    };
  }, []);
  if (!questions?.length) return null;
  return (
    <section className="ask-section" id="mine" aria-labelledby="ask-mine-title">
      <h2 id="ask-mine-title">Your questions</h2>
      <ol className="ask-list">
        {questions.map((item) => (
          <li key={item.id} className="ask-item">
            <p className="ask-meta">
              {AUDIENCE_LABELS[item.audience]} · {dateLabel(item.createdAt)}
              {item.anonymous ? ' · Asked anonymously' : ''}
            </p>
            <p className="ask-question">{item.body}</p>
            {item.answer ? (
              <div className="ask-answer">
                <p className="ask-answer-label">
                  Answer
                  {item.answeredAt ? ` · ${dateLabel(item.answeredAt)}` : ''}
                </p>
                <p>{item.answer}</p>
              </div>
            ) : (
              <p className="ask-waiting">
                {item.status === 'ARCHIVED'
                  ? 'Closed without a written answer.'
                  : 'Waiting for an answer.'}
              </p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

function PublishedAnswers() {
  const [audience, setAudience] = useState<QuestionAudience | ''>('');
  const [page, setPage] = useState(1);
  const [state, setState] = useState<{
    key: string;
    data: Page<PublishedQuestion> | null;
  }>({ key: '', data: null });
  const key = `${audience}:${page}`;

  useEffect(() => {
    let active = true;
    getPublished(audience, page)
      .then((data) => {
        if (active) setState({ key, data });
      })
      .catch(() => {
        if (active)
          setState({
            key,
            data: { data: [], total: 0, page: 1, pageSize: 25, totalPages: 0 },
          });
      });
    return () => {
      active = false;
    };
  }, [audience, page, key]);

  const data = state.key === key ? state.data : null;
  if (data && !data.total && !audience) return null;
  return (
    <section className="ask-section" aria-labelledby="ask-published-title">
      <div className="ask-section-head">
        <h2 id="ask-published-title">
          <HelpCircle size={20} aria-hidden="true" />
          Questions we’ve answered
        </h2>
        <div className="directory-filters" role="group" aria-label="Show answers from">
          {(['', 'PASTOR', 'SUNDAY_SCHOOL'] as const).map((value) => (
            <button
              key={value || 'all'}
              type="button"
              aria-pressed={audience === value}
              onClick={() => {
                setPage(1);
                setAudience(value);
              }}
            >
              {value ? AUDIENCE_LABELS[value] : 'All'}
            </button>
          ))}
        </div>
      </div>
      <p className="ask-note">
        Shared with permission and without names, in case they help someone else.
      </p>
      {!data ? (
        <Loading>Loading answers…</Loading>
      ) : !data.data.length ? (
        <p className="ask-waiting">Nothing shared here yet.</p>
      ) : (
        <>
          <div className="ask-faq">
            {data.data.map((item) => (
              <details key={item.id}>
                <summary>
                  <span>{item.question}</span>
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <div className="ask-faq-answer">
                  <p className="ask-answer-label">{AUDIENCE_LABELS[item.audience]} answered</p>
                  <p>{item.answer}</p>
                </div>
              </details>
            ))}
          </div>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            total={data.total}
            pageSize={data.pageSize}
            label="Answer pages"
            onPage={setPage}
          />
        </>
      )}
    </section>
  );
}
