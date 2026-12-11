import { Link } from 'react-router-dom';
import { Loading } from '../../common/components/Loading';
import { useContent } from '../../common/content/ContentContext';
import { youtubeEmbedUrl } from '../../common/content/livestream';
import { NewTabIndicator } from '../../common/components/NewTabIndicator';
import './WatchLive.css';

export function WatchLive() {
  const {
    content: { livestream },
    livestreamStatus,
    retryLivestream,
  } = useContent();
  const embed =
    livestreamStatus === 'ready' && livestream.enabled ? youtubeEmbedUrl(livestream.url) : null;
  return (
    <>
      <section className="watch-hero">
        <div className="watch-hero-inner">
          <div className="watch-intro">
            <h1>Worship with us, wherever you are.</h1>
            <p>Join the Oasis of Life family online for our services.</p>
          </div>
          {livestreamStatus === 'loading' ? (
            <div className="watch-offline">
              <Loading>Loading livestream settings…</Loading>
            </div>
          ) : livestreamStatus !== 'ready' ? (
            <div className="watch-offline" role="alert">
              <h2>Livestream unavailable</h2>
              <p>We couldn&rsquo;t load the livestream. Please try again.</p>
              <button className="btn watch-retry" type="button" onClick={retryLivestream}>
                Try again
              </button>
            </div>
          ) : embed ? (
            <div className="watch-player">
              <iframe
                src={embed}
                title="Oasis of Life service on YouTube"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          ) : (
            <div className="watch-offline">
              <h2>
                {livestream.enabled
                  ? 'This stream can’t be played here.'
                  : 'We’re not streaming right now.'}
              </h2>
              <p>
                {livestream.enabled
                  ? 'The stream link is not a supported YouTube video link.'
                  : 'Please check back when the next service begins.'}
              </p>
              {livestream.enabled && (
                <a
                  className="watch-external"
                  href={livestream.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open the saved stream <NewTabIndicator />
                </a>
              )}
            </div>
          )}
          {embed && (
            <p className="watch-help">
              Having trouble with the player?{' '}
              <a href={livestream.url} target="_blank" rel="noopener noreferrer">
                Watch on YouTube <NewTabIndicator />
              </a>
            </p>
          )}
        </div>
      </section>
      <section className="section watch-next">
        <div>
          <h2>Stay connected throughout the week.</h2>
          <p>Find service times, share a prayer request or explore messages.</p>
        </div>
        <div className="watch-actions">
          <Link className="btn" to="/visit">
            Service times &amp; visiting
          </Link>
          <Link className="link" to="/prayer">
            Send a prayer request
          </Link>
          <Link className="link" to="/messages">
            Explore messages
          </Link>
        </div>
      </section>
    </>
  );
}
