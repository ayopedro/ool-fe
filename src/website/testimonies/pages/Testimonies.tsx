import { Loading } from '../../../common/components/Loading';
import './Testimonies.css';
import { usePublicTestimonies } from '../../../common/testimonies/queries';
import { EmptyState, ErrorState } from '../../../common/components/StateMessage';

export function PublicTestimonies() {
  const { data: items, error, reload } = usePublicTestimonies();

  return (
    <section className="section testimony-public" aria-labelledby="testimonies-heading">
      <h2 id="testimonies-heading">Stories from our community</h2>
      <p>These testimonies have been shared by members and approved by the church.</p>
      {error ? (
        <ErrorState title="Testimonies could not be loaded" onRetry={reload}>
          {error}
        </ErrorState>
      ) : items === null ? (
        <Loading>Loading testimonies…</Loading>
      ) : items.length === 0 ? (
        <EmptyState size="inline">No testimonies have been published yet.</EmptyState>
      ) : (
        <div className="testimony-public-list" data-stack>
          {items.map((item) => (
            <article key={item.id}>
              <p className="testimony-content">{item.content}</p>
              <p className="testimony-author">{item.authorName || 'Anonymous'}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
