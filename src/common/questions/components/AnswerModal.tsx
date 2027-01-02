import {
  type StaffQuestion,
  AUDIENCE_NAMES,
  archiveQuestion,
  publishQuestion,
  answerQuestion,
} from '../api/questions';
import { useState } from 'react';
import { toast } from 'sonner';
import { errorMessage } from '../../lib/errors';
import { Modal } from '../../components/Modal';
import { askerLabel, when } from '../format';
import { ArchiveRestore, Archive, Send, Mail } from 'lucide-react';

export function AnswerModal({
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
      toast.error(errorMessage(failure, 'That didn’t work.'));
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
                <ArchiveRestore size={16} aria-hidden="true" />
                Bring back
              </>
            ) : (
              <>
                <Archive size={16} aria-hidden="true" />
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
                true,
              );
            }}
          >
            <Send size={16} aria-hidden="true" />
            {busy ? 'Saving…' : question.answer ? 'Update answer' : 'Send answer'}
          </button>
        </>
      }
    >
      <div className="answer-modal">
        <blockquote className="answer-question">{question.question}</blockquote>
        {question.asker.email && (
          <p className="ask-note">
            <Mail size={16} aria-hidden="true" /> {question.asker.email}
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
              Without who asked. Only if it might help others and the person wouldn&rsquo;t mind.
            </small>
          </span>
        </label>
        {publish && (
          <label className="ask-field">
            Question as shown publicly{' '}
            <span className="ask-optional">Remove anything personal</span>
            <textarea
              placeholder="The question as others will see it, without names or personal details"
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
