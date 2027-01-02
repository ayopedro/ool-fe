import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Bell,
  BookOpen,
  CalendarDays,
  EyeOff,
  Flag,
  HandHelping,
  type LucideIcon,
  Music,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useContext } from 'react';
import { AuthContext } from '../../common/auth/useAuth';
import { useReveal } from '../../common/hooks/useReveal';
import { FAQS, MORE_FEATURES, SHOWCASE, STORE_LINKS } from './connectFeatures';
import '../../common/site/pages/ChurchPages.css';
import './Connect.css';

const ICONS: Record<(typeof MORE_FEATURES)[number]['icon'], LucideIcon> = {
  calendar: CalendarDays,
  book: BookOpen,
  music: Music,
  users: Users,
  help: HandHelping,
  bell: Bell,
};

/** Signed in: straight into Oasis Connect. Otherwise: create an account, or sign in. */
function JoinButtons({ dark = false }: { dark?: boolean }) {
  const user = useContext(AuthContext)?.user ?? null;
  if (user)
    return (
      <div className="connect-actions">
        <Link className="btn is-icon-end" to="/portal">
          Open Oasis Connect
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
      </div>
    );
  return (
    <div className="connect-actions">
      <Link className={dark ? 'btn connect-btn-light' : 'btn'} to="/signup">
        Create your account
      </Link>
      <Link className={dark ? 'btn btn-ghost connect-btn-outline' : 'btn btn-ghost'} to="/login">
        Sign in
      </Link>
    </div>
  );
}

/** The store buttons, once the app is live. */
function StoreButtons() {
  const stores = [
    { href: STORE_LINKS.appStore, label: 'Download on the App Store' },
    { href: STORE_LINKS.googlePlay, label: 'Get it on Google Play' },
  ].filter((store): store is { href: string; label: string } => Boolean(store.href));
  if (!stores.length) return null;
  return (
    <div className="connect-actions">
      {stores.map((store) => (
        <a
          key={store.label}
          className="btn btn-ghost"
          href={store.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          {store.label}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      ))}
    </div>
  );
}

/** Oasis Connect: what the members' space is, and how to join. */
export function Connect() {
  const page = useReveal<HTMLDivElement>();
  return (
    <div ref={page}>
      <div className="church-page-hero connect-hero">
        <h1>Your church, in your pocket.</h1>
        <p>
          Oasis Connect is the members&rsquo; space for Oasis of Life: stay close to your church
          family through the week, find your place to serve and never miss what&rsquo;s on.
        </p>
        <JoinButtons />
        <StoreButtons />
      </div>

      <section className="section connect-showcase" aria-label="What you can do">
        {SHOWCASE.map((item, index) => (
          <article className="connect-feature" key={item.title}>
            {/* The phone slides in from its own side; the text rises just after it. */}
            <figure className="connect-phone" data-reveal={index % 2 ? 'right' : 'left'}>
              <img src={item.image} alt={item.alt} width={390} height={664} loading="lazy" />
            </figure>
            <div data-reveal data-reveal-delay="0.15">
              <h2>{item.title}</h2>
              <p>{item.body}</p>
            </div>
          </article>
        ))}
      </section>

      <section className="section connect-more" aria-labelledby="connect-more">
        <h2 id="connect-more" data-reveal>
          And much more
        </h2>
        <div className="connect-grid" data-stack>
          {MORE_FEATURES.map((feature) => {
            const Icon = ICONS[feature.icon];
            return (
              <div className="connect-card" key={feature.title}>
                <span className="connect-card-icon" aria-hidden="true">
                  <Icon size={24} />
                </span>
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="section connect-privacy" aria-labelledby="connect-privacy">
        <div data-reveal>
          <h2 id="connect-privacy">Safe, private and yours</h2>
          <p>
            Oasis Connect is only for our church family. Nothing you share there is public, and you
            decide what others see.
          </p>
        </div>
        <ul data-stagger>
          <li>
            <ShieldCheck size={24} aria-hidden="true" />
            <span>Only signed-in members can see the community.</span>
          </li>
          <li>
            <EyeOff size={24} aria-hidden="true" />
            <span>Your email address and phone number stay hidden unless you show them.</span>
          </li>
          <li>
            <Flag size={24} aria-hidden="true" />
            <span>Block or report anyone, and our team will look into it.</span>
          </li>
          <li>
            <Trash2 size={24} aria-hidden="true" />
            <span>Delete your account from your profile whenever you like.</span>
          </li>
        </ul>
      </section>

      <section className="section connect-faq" aria-labelledby="connect-faq">
        <h2 id="connect-faq" data-reveal>
          Questions
        </h2>
        <div className="connect-faq-list" data-stagger>
          {FAQS.map((item) => (
            <details key={item.question}>
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
        <p className="connect-faq-more">
          New to Oasis of Life?{' '}
          <Link className="link" to="/new">
            Start on our &ldquo;I&rsquo;m new here&rdquo; page
          </Link>
          .
        </p>
      </section>

      <section className="section">
        <div className="connect-join" data-reveal>
          <h2>Join your church family online</h2>
          <p>It&rsquo;s free for everyone who worships with us, and takes a couple of minutes.</p>
          <JoinButtons dark />
        </div>
      </section>
    </div>
  );
}
