import { albums, uploads } from '../churchMedia';
import { NewTabIndicator } from '../../common/components/NewTabIndicator';
import '../../common/site/pages/ChurchPages.css';

export function Gallery() {
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Gallery">
        <h1>Life together.</h1>
        <p>A glimpse of worship, celebration and community at Oasis of Life.</p>
      </div>
      <section className="section">
        <h2>From the gallery</h2>
        <div className="gallery-grid">
          {albums.map(([title, image, id]) => (
            <a
              className="gallery-item"
              key={id}
              href={`https://rccgsouthampton.org/photo-gallery/?type_0=gallery&album_gallery_id_0=${id}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <img src={`${uploads}/photo-gallery/thumb/${image}`} alt="" loading="lazy" />
              <strong>
                {title} <NewTabIndicator />
              </strong>
            </a>
          ))}
        </div>
      </section>
    </>
  );
}
