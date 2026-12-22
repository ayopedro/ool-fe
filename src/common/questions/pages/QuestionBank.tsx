import { useState } from 'react';
import { Globe, MessageCircleQuestion } from 'lucide-react';
import { Loading } from '../../components/Loading';
import { Pagination } from '../../components/Pagination';
import { AUDIENCE_LABELS, AUDIENCE_NAMES } from '../api/questions';
import type { QuestionAudience, QuestionStatus, StaffQuestion } from '../api/questions';
import '../components/Questions.css';
import { when, STATUS_LABELS, askerLabel } from '../format';
import { AnswerModal } from '../components/AnswerModal';
import { useQuestionBank } from '../queries';

/**
 * Questions sent to the pastor or the Sunday school. Each person only sees the questions they
 * answer: the pastor's need the questions:pastor permission; the Sunday school's go to its
 * department, where they show as a tab on its wall (`embedded`, with `only` set to SUNDAY_SCHOOL).
 */
export function QuestionBank({
  variant = 'admin',
  only,
}: {
  variant?: 'admin' | 'portal' | 'embedded';
  only?: QuestionAudience;
}) {
  const [chosen, setAudience] = useState<QuestionAudience | ''>('');
  const audience = only ?? chosen;
  const [status, setStatus] = useState<QuestionStatus | ''>('NEW');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<StaffQuestion | null>(null);
  // Keep the last page while the next loads, so the tabs and counts stay put.
  const { data: latest, error, reload, query } = useQuestionBank(audience, status, page);
  const bank = query.isPlaceholderData ? null : latest;
  const audiences = only ? [only] : (latest?.audiences ?? []);
  const forbidden = /forbidden/i.test(error ?? '');

  return (
    <div
      className={
        variant === 'admin'
          ? 'admin-page question-bank'
          : `question-bank is-portal${variant === 'embedded' ? ' is-embedded' : ''}`
      }
    >
      {variant === 'embedded' ? (
        <p className="question-bank-intro">
          Questions people have sent {AUDIENCE_NAMES[audiences[0] ?? 'SUNDAY_SCHOOL']}. Anyone in
          the department can answer. Some are personal: keep them confidential.
        </p>
      ) : (
        <header className={variant === 'admin' ? 'admin-page-heading' : 'ask-head'}>
          <div>
            {variant === 'admin' ? (
              <p className="admin-overline">Pastoral care</p>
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
      )}
      {forbidden ? (
        <p role="alert">
          The question bank is for the pastor&rsquo;s team and the Sunday school department.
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
                  {value && latest?.counts[value] ? (
                    <span className="question-count">{latest.counts[value]}</span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>
          {error ? (
            <p role="alert">
              {error}{' '}
              <button className="btn btn-small btn-ghost" type="button" onClick={reload}>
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
            reload();
          }}
        />
      )}
    </div>
  );
}
