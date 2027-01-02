import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarCheck,
  Cake,
  Heart,
  Home,
  Mail,
  MessageSquareText,
  Phone,
  Users,
  UsersRound,
} from 'lucide-react';
import { Avatar } from '../../components/Avatar';
import { EmptyState } from '../../../common/components/StateMessage';
import { plainMentions } from '../../feed/mentions';
import { feedPostLink } from '../../feed/api/feed';
import {
  type Link_,
  type Profile,
  dayMonth,
  postDate,
} from '../../../common/members/publicProfile';
import '../pages/MemberProfile.css';

const monthYear = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/**
 * The pieces of a member's page: the header, what they belong to and their recent posts. People
 * see them on each other's pages, and you see your own on Your profile.
 */
export function ProfileHero({ profile, children }: { profile: Profile; children?: ReactNode }) {
  const initials = `${profile.firstName[0] ?? ''}${profile.lastName[0] ?? ''}`.toUpperCase();
  return (
    <header className="member-profile-hero">
      <Avatar
        className="member-profile-avatar"
        name={profile.name}
        photoUrl={profile.photoUrl}
        initials={initials}
      />
      <div>
        <h1>
          {profile.name}
          {profile.isSelf && <span className="member-profile-you">You</span>}
        </h1>
        {profile.occupation && <p className="member-profile-occupation">{profile.occupation}</p>}
        {profile.bio && <p className="member-profile-bio">{profile.bio}</p>}
        <ul className="member-profile-contact">
          {profile.email && (
            <li>
              <Mail size={16} aria-hidden="true" />
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </li>
          )}
          {!profile.isSelf && !profile.email && !profile.phone && (
            <li>Contact details are private</li>
          )}
          {profile.phone && (
            <li>
              <Phone size={16} aria-hidden="true" />
              <a href={`tel:${profile.phone}`}>{profile.phone}</a>
            </li>
          )}
        </ul>
        {(profile.birthday || profile.weddingAnniversary || profile.memberSince) && (
          <ul className="member-profile-days">
            {profile.memberSince && (
              <li>
                <CalendarCheck size={16} aria-hidden="true" />
                Member since {monthYear.format(new Date(`${profile.memberSince}T00:00:00Z`))}
              </li>
            )}
            {profile.birthday && (
              <li>
                <Cake size={16} aria-hidden="true" />
                Birthday · {dayMonth(profile.birthday)}
              </li>
            )}
            {profile.weddingAnniversary && (
              <li>
                <Heart size={16} aria-hidden="true" />
                Wedding anniversary · {dayMonth(profile.weddingAnniversary)}
              </li>
            )}
          </ul>
        )}
      </div>
      {children}
    </header>
  );
}

export function BelongsTo({ profile }: { profile: Profile }) {
  const belongs: { label: string; icon: typeof Users; base: string; items: Link_[] }[] = [
    { label: 'Groups', icon: Users, base: '/portal/groups', items: profile.groups },
    {
      label: 'Departments',
      icon: UsersRound,
      base: '/portal/departments',
      items: profile.departments,
    },
    {
      label: 'House fellowships',
      icon: Home,
      base: '/portal/fellowships',
      items: profile.fellowships,
    },
  ];
  return (
    <section className="member-profile-card" aria-labelledby="profile-belongs">
      <h2 id="profile-belongs">Belongs to</h2>
      {belongs.every((group) => group.items.length === 0) ? (
        <p className="member-profile-muted">
          {profile.isSelf ? 'You haven’t' : `${profile.firstName} hasn’t`} joined any groups,
          departments or fellowships yet.
        </p>
      ) : (
        belongs
          .filter((group) => group.items.length)
          .map(({ label, icon: Icon, base, items }) => (
            <div className="member-profile-belongs" key={label}>
              <h3>
                <Icon size={16} aria-hidden="true" />
                {label}
              </h3>
              <ul>
                {items.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`${base}/${encodeURIComponent(base.endsWith('fellowships') ? item.id : (item.slug ?? item.id))}`}
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))
      )}
    </section>
  );
}

export function RecentPosts({ profile }: { profile: Profile }) {
  return (
    <section className="member-profile-card" aria-labelledby="profile-posts">
      <h2 id="profile-posts">
        <MessageSquareText size={16} aria-hidden="true" />
        Recent posts
      </h2>
      {profile.recentPosts.length === 0 ? (
        <EmptyState size="inline">No posts yet.</EmptyState>
      ) : (
        <ul className="member-profile-posts">
          {profile.recentPosts.map((post) => (
            <li key={post.id}>
              <Link to={feedPostLink('MEMBER_POST', post.id)}>
                <p>
                  {(() => {
                    const text = plainMentions(post.content);
                    return text.length > 220 ? `${text.slice(0, 217)}…` : text;
                  })()}
                </p>
                <time dateTime={post.createdAt}>{postDate(post.createdAt)}</time>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
