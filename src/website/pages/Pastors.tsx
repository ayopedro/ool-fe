import { NewTabIndicator } from '../../common/components/NewTabIndicator';
import { leaders } from '../churchMedia';
import '../../common/site/pages/ChurchPages.css';

export function Pastors() {
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Our leaders">
        <h1>Meet our church leaders.</h1>
        <p>Get to know the people serving the Oasis of Life family.</p>
      </div>
      <section className="section">
        <div className="pastor-intro">
          <h2>A welcome from our parish pastor</h2>
          <p>“Oasis of Life, RCCG Southampton is a place for you to feel at home.”</p>
          <a
            className="link"
            href="https://rccgsouthampton.org/meet-our-pastor/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Read the pastor&rsquo;s welcome <NewTabIndicator />
          </a>
        </div>
        <div className="leader-grid">
          {leaders.map(({ name, role, image }) => (
            <article key={name}>
              <img src={image} alt={name} width="800" height="1000" loading="lazy" />
              <h3>{name}</h3>
              {role && <p className="muted">{role}</p>}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
