import { useState } from 'react';
import { type QuestionAudience, AUDIENCE_LABELS } from '../api/questions';
import { HelpCircle, ChevronDown } from 'lucide-react';
import { Loading } from '../../components/Loading';
import { Pagination } from '../../components/Pagination';
import { usePublishedAnswers } from '../queries';
import { EmptyState } from '../../components/StateMessage';

export function PublishedAnswers() {
  const [audience, setAudience] = useState<QuestionAudience | ''>('');
  const [page, setPage] = useState(1);
  // If answers can't load, show none rather than an error.
  const published = usePublishedAnswers(audience, page);
  const data = published.isError
    ? { data: [], total: 0, page: 1, pageSize: 25, totalPages: 0 }
    : (published.data ?? null);
  if (data && !data.total && !audience) return null;
  return (
    <section className="ask-section" aria-labelledby="ask-published-title">
      <div className="ask-section-head">
        <h2 id="ask-published-title">
          <HelpCircle size={20} aria-hidden="true" />
          Questions we&rsquo;ve answered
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
        <EmptyState size="inline">Nothing shared here yet.</EmptyState>
      ) : (
        <>
          <div className="ask-faq">
            {data.data.map((item) => (
              <details key={item.id}>
                <summary>
                  <span>{item.question}</span>
                  <ChevronDown size={20} aria-hidden="true" />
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
