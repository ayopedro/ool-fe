import { useState } from 'react';
import { keepPreviousData } from '@tanstack/react-query';
import { Globe, MessageCircleQuestion } from 'lucide-react';
import { Loading } from '../../components/Loading';
import { Pagination } from '../../components/Pagination';
import { AUDIENCE_LABELS, AUDIENCE_NAMES, getQuestionBank } from '../api/questions';
import type { QuestionAudience, QuestionStatus, StaffQuestion } from '../api/questions';
import { useLoad } from '../../hooks/useLoad';
import '../components/Questions.css';
import { when, STATUS_LABELS, askerLabel } from '../format';
import { AnswerModal } from '../components/AnswerModal';

/**
 * Questions sent to the pastor or the Sunday school. Each person only sees the questions they
 * answer: the pastor's need the questions:pastor permission; the Sunday school's go to its
 * department.
 */
export function QuestionBank({ variant = 'admin' }: { variant?: 'admin' | 'portal' }) {
  const [audience, setAudience] = useState<QuestionAudience | ''>('');
  const [status, setStatus] = useState<QuestionStatus | ''>('NEW');
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<StaffQuestion | null>(null);
  // Keep the last page while the next loads, so the tabs and counts stay put.
  const {
    data: latest,
    error,
    reload,
    query,
  } = useLoad(
    ['question-bank', audience, status, page],
    () => getQuestionBank({ page, audience, status }),
    'Questions could not be loaded.',
    { placeholderData: keepPreviousData },
  );
  const bank = query.isPlaceholderData ? null : latest;
  const audiences = latest?.audiences ?? [];
  const forbidden = /forbidden/i.test(error ?? '');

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
