import { HandHeart, Lock, Phone, Users } from 'lucide-react';
import { telHref } from '../../../common/settings/church';

export function PrayerIntro({ signedIn, phone }: { signedIn: boolean; phone: string }) {
  return (
    <div className="prayer-intro">
      <h2>Share a prayer request</h2>
      <p>
        {signedIn ? 'Your' : 'You don’t need an account. Your'} request goes to our Intercessors, a
        team who pray faithfully for every need shared with the church.
      </p>
      <ul className="prayer-assurances">
        <li>
          <span aria-hidden="true">
            <Users size={18} />
          </span>
          <div>
            <strong>Seen only by our Intercessors</strong>Requests are never shown publicly on the
            website.
          </div>
        </li>
        <li>
          <span aria-hidden="true">
            <Lock size={18} />
          </span>
          <div>
            <strong>Share as much or as little as you like</strong>Your name and email are optional,
            and you can stay anonymous.
          </div>
        </li>
        <li>
          <span aria-hidden="true">
            <HandHeart size={18} />
          </span>
          <div>
            <strong>Prayed for by name or need</strong>Intercessors mark each request as they pray
            for it.
          </div>
        </li>
      </ul>
      <p className="prayer-call">
        <Phone size={16} aria-hidden="true" />
        Prefer to talk? Call{' '}
        <a className="link" href={telHref(phone)}>
          {phone}
        </a>
        .
      </p>
    </div>
  );
}
