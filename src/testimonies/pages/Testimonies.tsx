import { Loading } from '../../components/Loading';
import { getPublicTestimonies } from '../api/testimonies';
import './Testimonies.css';
import { useLoad } from '../../hooks/useLoad';

export function PublicTestimonies() {
  const {
    data: items,
    error,
    reload,
  } = useLoad(
    ['testimonies', 'public'],
    () => getPublicTestimonies(),
    'Something went wrong. Please try again.',
  );

  return (
    <section className="section testimony-public" aria-labelledby="testimonies-heading">
      <h2 id="testimonies-heading">Stories from our community</h2>
      <p>These testimonies have been shared by members and approved by the church.</p>
      {error ? (
        <div role="alert">
          <p>Testimonies could not be loaded. {error}</p>
          <button className="testimony-text-button" type="button" onClick={reload}>
            Try again
          </button>
        </div>
      ) : items === null ? (
        <Loading>Loading testimonies…</Loading>
      ) : items.length === 0 ? (
        <p>No testimonies have been published yet.</p>
      ) : (
        <div className="testimony-public-list">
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
