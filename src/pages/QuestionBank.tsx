import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Archive, ArchiveRestore, Globe, Mail, MessageCircleQuestion, Send } from 'lucide-react';
import { Loading } from '../components/Loading';
import { Modal } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import {
  answerQuestion,
  archiveQuestion,
  AUDIENCE_LABELS,
  AUDIENCE_NAMES,
  getQuestionBank,
  publishQuestion,
} from '../questions/api';
import type {
  QuestionAudience,
  QuestionBank as Bank,
  QuestionStatus,
  StaffQuestion,
} from '../questions/api';
import '../questions/Questions.css';

function message(failure: unknown, fallback: string) {
  return failure instanceof Error ? failure.message : fallback;
}

const when = (value: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
const STATUS_LABELS: Record<QuestionStatus, string> = {
  NEW: 'New',
  ANSWERED: 'Answered',
  ARCHIVED: 'Archived',
};

function askerLabel(asker: StaffQuestion['asker']) {
  if (asker.kind === 'anonymous-member') return 'A member (anonymous)';
  if (asker.kind === 'anonymous') return 'Anonymous visitor';
  const name = asker.name ?? (asker.kind === 'member' ? 'A member' : 'A visitor');
  return asker.kind === 'visitor' ? `${name} (visitor)` : name;
}

/**
 * Questions sent to the pastor or the Sunday school. Each person only sees the questions they
 * answer: the pastor's need the questions:pastor permission; the Sunday school's go to its
 * department.
 */
export function QuestionBank({ variant = 'admin' }: { variant?: 'admin' | 'portal' }) {
  const [audience, setAudience] = useState<QuestionAudience | ''>('');
  const [status, setStatus] = useState<QuestionStatus | ''>('NEW');
  const [page, setPage] = useState(1);
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<{ key: string; bank: Bank | null; error: string | null }>({
    key: '',
    bank: null,
    error: null,
  });
  const [open, setOpen] = useState<StaffQuestion | null>(null);
  const key = `${audience}:${status}:${page}:${attempt}`;

  useEffect(() => {
    let active = true;
    getQuestionBank({ page, audience, status })
      .then((bank) => {
        if (active) setState({ key, bank, error: null });
      })
      .catch((failure: unknown) => {
        if (active)
          setState({ key, bank: null, error: message(failure, 'Questions could not be loaded.') });
      });
    return () => {
      active = false;
    };
  }, [audience, status, page, key]);

  const bank = state.key === key ? state.bank : null;
  const audiences = state.bank?.audiences ?? [];
  const forbidden = /forbidden/i.test(state.error ?? '');

  return (
    <div className={variant === 'admin' ? 'admin-page question-bank' : 'question-bank is-portal'}>
      <header className={variant === 'admin' ? 'admin-page-heading' : 'ask-head'}>
        <div>
          {variant === 'admin' ? (
            <p className="admin-overline">PASTORAL CARE</p>
          ) : (
            <p className="ask-eyebrow">
              <MessageCircleQuestion size={16} aria-hidden="true" />
              Question bank
            </p>
          )}
          <h1>Question bank</h1>
          <p>
            Questions people have sent{' '}
            {audiences.length === 1
              ? `to ${AUDIENCE_NAMES[audiences[0]]}`
              : 'to the pastor and the Sunday school'}
            . Some are personal: keep them confidential.
          </p>
        </div>
      </header>
      {forbidden ? (
        <p role="alert">
          The question bank is for the pastor’s team and the Sunday school department.
        </p>
      ) : (
        <>
          <div className="question-bank-filters">
            {audiences.length > 1 && (
              <div className="directory-filters" role="group" aria-label="Questions for">
                {(['', ...audiences] as const).map((value) => (
                  <button
                    key={value || 'all'}
                    type="button"
                    aria-pressed={audience === value}
                    onClick={() => {
                      setPage(1);
                      setAudience(value);
                    }}
                  >
                    {value ? AUDIENCE_LABELS[value] : 'Everyone'}
                  </button>
                ))}
              </div>
            )}
            <div className="directory-filters" role="group" aria-label="Status">
              {(['NEW', 'ANSWERED', 'ARCHIVED', ''] as const).map((value) => (
                <button
                  key={value || 'all'}
                  type="button"
                  aria-pressed={status === value}
                  onClick={() => {
                    setPage(1);
                    setStatus(value);
                  }}
                >
                  {value ? STATUS_LABELS[value] : 'All'}
                  {value && state.bank?.counts[value] ? (
                    <span className="question-count">{state.bank.counts[value]}</span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>
          {state.error && state.key === key ? (
            <p role="alert">
              {state.error}{' '}
              <button
                className="btn btn-small btn-ghost"
                type="button"
                onClick={() => setAttempt((n) => n + 1)}
              >
                Try again
              </button>
            </p>
          ) : !bank ? (
            <Loading>Loading questions…</Loading>
          ) : !bank.data.length ? (
            <p className="ask-waiting">
              {status === 'NEW' ? 'No new questions. You’re all caught up.' : 'No questions here.'}
            </p>
          ) : (
            <>
              <ol className="question-bank-list">
                {bank.data.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      className="question-bank-item"
                      onClick={() => setOpen(item)}
                    >
                      <span className="ask-meta">
                        <span className={`question-status is-${item.status.toLowerCase()}`}>
                          {STATUS_LABELS[item.status]}
                        </span>
                        {audiences.length > 1 && <span>For {AUDIENCE_NAMES[item.audience]}</span>}
                        <span>{askerLabel(item.asker)}</span>
                        <span>{when(item.createdAt)}</span>
                        {item.published && (
                          <span>
                            <Globe size={12} aria-hidden="true" />
                            Published
                          </span>
                        )}
                      </span>
                      <span className="question-bank-text">{item.question}</span>
                      {item.answer && (
                        <span className="question-bank-preview">
                          Answered{item.answeredBy ? ` by ${item.answeredBy}` : ''}: {item.answer}
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ol>
              <Pagination
                page={bank.page}
                totalPages={bank.totalPages}
                total={bank.total}
                pageSize={bank.pageSize}
                label="Question pages"
                onPage={setPage}
              />
            </>
          )}
        </>
      )}
      {open && (
        <AnswerModal
          question={open}
          onClose={() => setOpen(null)}
          onChanged={(next) => {
            setOpen(next);
            setAttempt((n) => n + 1);
          }}
        />
      )}
    </div>
  );
}

function AnswerModal({
  question,
  onClose,
  onChanged,
}: {
  question: StaffQuestion;
  onClose: () => void;
  onChanged: (question: StaffQuestion | null) => void;
}) {
  const [answer, setAnswer] = useState(question.answer ?? '');
  const [publish, setPublish] = useState(question.published);
  const [publicQuestion, setPublicQuestion] = useState(
    question.publicQuestion ?? question.question,
  );
  const [busy, setBusy] = useState(false);
  const replyTo =
    question.asker.kind === 'member' || question.asker.kind === 'anonymous-member'
      ? 'They’ll get a notification in Oasis Connect.'
      : question.asker.email
        ? `We’ll email it to ${question.asker.email}.`
        : 'They didn’t leave an email, so they’ll only see it if you publish it.';

  async function run(
    work: () => Promise<StaffQuestion & { emailed?: boolean }>,
    done: string,
    close = false,
  ) {
    if (busy) return;
    setBusy(true);
    try {
      const next = await work();
      toast.success(
        next.emailed === false && question.asker.email && !question.answer
          ? 'Answer saved, but the email couldn’t be sent. Check the email settings.'
          : done,
      );
      onChanged(close ? null : next);
    } catch (failure) {
      toast.error(message(failure, 'That didn’t work.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal
      open
      size="large"
      title={`Question for ${AUDIENCE_NAMES[question.audience]}`}
      description={`${askerLabel(question.asker)} · ${when(question.createdAt)}`}
      onClose={onClose}
      footer={
        <>
          <button
            className="btn btn-ghost btn-small"
            type="button"
            disabled={busy}
            onClick={() => {
              void run(
                () => archiveQuestion(question.id, question.status !== 'ARCHIVED'),
                question.status === 'ARCHIVED' ? 'Question brought back.' : 'Question archived.',
                true,
              );
            }}
          >
            {question.status === 'ARCHIVED' ? (
              <>
                <ArchiveRestore size={15} aria-hidden="true" />
                Bring back
              </>
            ) : (
              <>
                <Archive size={15} aria-hidden="true" />
                Archive
              </>
            )}
          </button>
          {question.answer && answer.trim() === question.answer && (
            <button
              className="btn btn-ghost btn-small"
              type="button"
              disabled={busy}
              onClick={() => {
                void run(
                  () =>
                    publishQuestion(
                      question.id,
                      publish,
                      publish ? publicQuestion.trim() : undefined,
                    ),
                  publish ? 'Published on the questions page.' : 'Taken off the questions page.',
                );
              }}
            >
              Save publishing
            </button>
          )}
          <button
            className="btn btn-small"
            type="button"
            disabled={busy || answer.trim().length < 2 || answer.trim() === (question.answer ?? '')}
            onClick={() => {
              void run(
                () =>
                  answerQuestion(question.id, {
                    answer: answer.trim(),
                    publish,
                    publicQuestion: publish ? publicQuestion.trim() : undefined,
                  }),
                question.answer ? 'Answer updated.' : 'Answer sent.',
              );
            }}
          >
            <Send size={15} aria-hidden="true" />
            {busy ? 'Saving…' : question.answer ? 'Update answer' : 'Send answer'}
          </button>
        </>
      }
    >
      <div className="answer-modal">
        <blockquote className="answer-question">{question.question}</blockquote>
        {question.asker.email && (
          <p className="ask-note">
            <Mail size={14} aria-hidden="true" /> {question.asker.email}
          </p>
        )}
        <label className="ask-field">
          {question.answer ? 'Your answer' : 'Write an answer'}
          <textarea
            rows={6}
            maxLength={5000}
            value={answer}
            onChange={(event) => setAnswer(event.target.value)}
            placeholder="Write as you would speak to them."
          />
        </label>
        {!question.answer && <p className="ask-note">{replyTo}</p>}
        {question.answeredBy && (
          <p className="ask-note">
            Answered by {question.answeredBy}
            {question.answeredAt ? ` on ${when(question.answeredAt)}` : ''}.
          </p>
        )}
        <label className="ask-check">
          <input
            type="checkbox"
            checked={publish}
            onChange={(event) => setPublish(event.target.checked)}
          />
          <span>
            <strong>Share on the public questions page</strong>
            <small>
              Without who asked. Only if it might help others and the person wouldn’t mind.
            </small>
          </span>
        </label>
        {publish && (
          <label className="ask-field">
            Question as shown publicly{' '}
            <span className="ask-optional">Remove anything personal</span>
            <textarea
              rows={3}
              maxLength={3000}
              value={publicQuestion}
              onChange={(event) => setPublicQuestion(event.target.value)}
            />
          </label>
        )}
      </div>
    </Modal>
  );
}
