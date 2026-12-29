import { NewTabIndicator } from '../../../common/components/NewTabIndicator';

/** The way to the official app, shown when there is no devotional of our own for today. */
export function OpenHeavensCard() {
  return (
    <aside className="devotional-source">
      <div>
        <h2>RCCG Open Heavens</h2>
        <p>Find the Open Heavens devotional app, linked from the RCCG website.</p>
      </div>
      <a className="btn" href="https://eopenheavens.com/" target="_blank" rel="noopener noreferrer">
        Explore the app <NewTabIndicator />
      </a>
    </aside>
  );
}
