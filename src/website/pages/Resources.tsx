import { useContent } from '../../common/content/ContentContext';
import { useState } from 'react';
import { NewTabIndicator } from '../../common/components/NewTabIndicator';
import { Link } from 'react-router-dom';
import '../../common/site/pages/ChurchPages.css';

export function Resources() {
  const {
    content: { hymns, declarations },
  } = useContent();
  const [query, setQuery] = useState('');
  const search = query.trim().toLocaleLowerCase();
  const matchingHymns = hymns.filter((hymn) => hymn.title.toLocaleLowerCase().includes(search));
  const matchingDeclarations = declarations.filter((item) =>
    `${item.title} ${item.body}`.toLocaleLowerCase().includes(search),
  );
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Resources">
        <h1>Faith for every day.</h1>
        <p>Make space for worship and reflection wherever you are.</p>
      </div>
      <div className="section resource-search">
        <label>
          Search hymns and declarations
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title or word"
          />
        </label>
        <p className="muted small" role="status">
          {matchingHymns.length} hymns and {matchingDeclarations.length} declarations found
        </p>
      </div>
      <section className="section resource-grid">
        <div>
          <h2>Hymnal</h2>
          {matchingHymns.length ? (
            matchingHymns.map((hymn) => (
              <p className="resource-item" key={hymn.id}>
                <a className="link" href={hymn.url} target="_blank" rel="noopener noreferrer">
                  {hymn.title} <NewTabIndicator />
                </a>
              </p>
            ))
          ) : (
            <p>
              {hymns.length
                ? 'No hymns match your search.'
                : 'The church’s hymnal links will appear here once they are added.'}
            </p>
          )}
        </div>
        <div>
          <h2>Declarations</h2>
          {matchingDeclarations.length ? (
            matchingDeclarations.map((item) => (
              <article className="resource-item" key={item.id}>
                <h3>{item.title}</h3>
                <p className="resource-text">{item.body}</p>
              </article>
            ))
          ) : (
            <p>
              {declarations.length
                ? 'No declarations match your search.'
                : 'The church’s declarations will appear here once they are added.'}
            </p>
          )}
        </div>
      </section>
      <section className="section resource-end">
        <p>Looking for a community to grow with?</p>
        <Link className="link" to="/groups">
          Explore groups
        </Link>
      </section>
    </>
  );
}
