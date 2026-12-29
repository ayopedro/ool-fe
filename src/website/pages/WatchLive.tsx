import { Link } from 'react-router-dom';
import { Loading } from '../../common/components/Loading';
import { useContent } from '../../common/content/ContentContext';
import { youtubeEmbedUrl } from '../../common/content/livestream';
import { NewTabIndicator } from '../../common/components/NewTabIndicator';
import { NotStreaming } from '../components/NotStreaming';
import './WatchLive.css';
import { ErrorState } from '../../common/components/StateMessage';

export function WatchLive() {
  const {
    content: { livestream, recordings },
    livestreamStatus,
    retryLivestream,
  } = useContent();
  const embed =
    livestreamStatus === 'ready' && livestream.enabled ? youtubeEmbedUrl(livestream.url) : null;
  // The most recent recording with something to watch, to catch up on between services.
  const latest = recordings
    .filter((item) => item.url || item.videoUrl)
    .reduce<(typeof recordings)[number] | undefined>(
      (best, item) => (!best || (item.date ?? '') > (best.date ?? '') ? item : best),
      undefined,
    );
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
            <ErrorState
              title="Livestream unavailable"
              className="watch-offline"
              onRetry={retryLivestream}
            >
              We couldn&rsquo;t load the livestream. Please try again.
            </ErrorState>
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
          ) : livestream.enabled ? (
            <div className="watch-offline">
              <h2>This stream can&rsquo;t be played here.</h2>
              <p>The stream link is not a supported YouTube video link.</p>
              <a
                className="watch-external"
                href={livestream.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                Open the saved stream <NewTabIndicator />
              </a>
            </div>
          ) : (
            <NotStreaming latest={latest} />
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
      {/* Between services the off-air panel has these links already. */}
      {embed && (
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
              Watch past sermons
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
