import { useState } from 'react';
import { greetingFor } from '../../../common/feed/celebrations';
import { Sunrise, Sun, Moon, HandHeart, MessageSquareQuote, Radio, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

export function FeedGreeting({ firstName }: { firstName?: string }) {
  const [now] = useState(() => new Date());
  const greeting = greetingFor(now);
  const Icon = greeting === 'Good morning' ? Sunrise : greeting === 'Good afternoon' ? Sun : Moon;
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(now);
  const isSunday = now.getDay() === 0;
  return (
    <header className="feed-greeting">
      <div className="feed-greeting-text">
        <p className="feed-greeting-date">
          <Icon size={16} aria-hidden="true" />
          {today}
        </p>
        <h1>
          {greeting}
          {firstName ? `, ${firstName}` : ''}
        </h1>
        <p>
          {isSunday
            ? 'Have a blessed Sunday. Here’s what’s happening across the church family.'
            : 'Here’s what’s happening across the church family today.'}
        </p>
      </div>
      <nav className="feed-quick-links" aria-label="Quick actions">
        <Link to="/prayer">
          <HandHeart size={17} aria-hidden="true" />
          Prayer request
        </Link>
        <Link to="/portal/testimony">
          <MessageSquareQuote size={17} aria-hidden="true" />
          Share a testimony
        </Link>
        <Link to="/live">
          <Radio size={17} aria-hidden="true" />
          Watch live
        </Link>
        <Link to="/bulletins">
          <BookOpen size={17} aria-hidden="true" />
          Bulletins
        </Link>
      </nav>
    </header>
  );
}
