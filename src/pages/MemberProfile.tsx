import { useEffect, useState } from 'react';
import { Avatar } from '../components/Avatar';
import { Loading } from '../components/Loading';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Cake,
  Heart,
  Home,
  Mail,
  MessageSquareText,
  Phone,
  Users,
  UsersRound,
} from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { plainMentions } from '../feed/mentions';
import { feedPostLink } from '../feed/api';
import './MemberProfile.css';
import { ReportButton } from '../safety/ReportButton';
import { BlockButton } from '../safety/Blocking';

type Link_ = { id: string; slug: string | null; name: string };
type DayMonth = { month: number; day: number };
type Profile = {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  photoUrl?: string | null;
  email: string | null;
  phone: string | null;
  ageBand: string | null;
  isSelf: boolean;
  birthday: DayMonth | null;
  weddingAnniversary: DayMonth | null;
  groups: Link_[];
  departments: Link_[];
  fellowships: Link_[];
  recentPosts: { id: string; content: string; createdAt: string }[];
};

const dayMonth = (value: DayMonth) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(2000, value.month - 1, value.day)));
const postDate = (value: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(value));

/** What members can see about each other. */
export function MemberProfile() {
  const { id = '' } = useParams();
  const { request } = useAuth();
  const [state, setState] = useState<{
    id: string;
    profile: Profile | null;
    error: string | null;
  }>({ id: '', profile: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    request<Profile>(`members/${encodeURIComponent(id)}/profile`)
      .then((profile) => {
        if (active) setState({ id, profile, error: null });
      })
      .catch((failure: unknown) => {
        if (active)
          setState({
            id,
            profile: null,
            error: failure instanceof Error ? failure.message : 'This profile could not be loaded.',
          });
      });
    return () => {
      active = false;
    };
  }, [id, request, attempt]);

  const current = state.id === id ? state : { profile: null, error: null };
  const profile = current.profile;
  const initials = profile
    ? `${profile.firstName[0] ?? ''}${profile.lastName[0] ?? ''}`.toUpperCase()
    : '';
  const belongs: {
    label: string;
    icon: typeof Users;
    base: string;
    items: Link_[];
  }[] = profile
    ? [
        {
          label: 'Groups',
          icon: Users,
          base: '/portal/groups',
          items: profile.groups,
        },
        {
          label: 'Departments',
          icon: UsersRound,
          base: '/portal/departments',
          items: profile.departments,
        },
        {
          label: 'House fellowship',
          icon: Home,
          base: '/portal/fellowships',
          items: profile.fellowships,
        },
      ]
    : [];

  return (
    <div className="member-profile">
      <Link className="member-profile-back" to="/portal/people">
        <ArrowLeft size={16} aria-hidden="true" />
        People
      </Link>
      {current.error ? (
        <div className="member-profile-state" role="alert">
          <p>{current.error}</p>
          <button className="btn btn-small" type="button" onClick={() => setAttempt((n) => n + 1)}>
            Try again
          </button>
        </div>
      ) : !profile ? (
        <Loading>Loading profile…</Loading>
      ) : (
        <>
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
              <ul className="member-profile-contact">
                {profile.email && (
                  <li>
                    <Mail size={15} aria-hidden="true" />
                    <a href={`mailto:${profile.email}`}>{profile.email}</a>
                  </li>
                )}
                {!profile.isSelf && !profile.email && !profile.phone && (
                  <li>Contact details are private</li>
                )}
                {profile.phone && (
                  <li>
                    <Phone size={15} aria-hidden="true" />
                    <a href={`tel:${profile.phone}`}>{profile.phone}</a>
                  </li>
                )}
              </ul>
              {(profile.birthday || profile.weddingAnniversary) && (
                <ul className="member-profile-days">
                  {profile.birthday && (
                    <li>
                      <Cake size={15} aria-hidden="true" />
                      Birthday · {dayMonth(profile.birthday)}
                    </li>
                  )}
                  {profile.weddingAnniversary && (
                    <li>
                      <Heart size={15} aria-hidden="true" />
                      Wedding anniversary · {dayMonth(profile.weddingAnniversary)}
                    </li>
                  )}
                </ul>
              )}
            </div>
            {profile.isSelf ? (
              <Link className="btn btn-small btn-ghost member-profile-edit" to="/portal/profile">
                Edit your profile
              </Link>
            ) : (
              <div className="member-profile-safety">
                <ReportButton
                  kind="MEMBER"
                  id={profile.id}
                  author={{ memberId: profile.id, displayName: profile.name }}
                />
                <BlockButton memberId={profile.id} name={profile.firstName} />
              </div>
            )}
          </header>

          <div className="member-profile-grid">
            <section className="member-profile-card" aria-labelledby="profile-belongs">
              <h2 id="profile-belongs">Belongs to</h2>
              {belongs.every((group) => group.items.length === 0) ? (
                <p className="member-profile-muted">
                  {profile.isSelf ? 'You haven’t' : `${profile.firstName} hasn’t`} joined any
                  groups, departments or fellowships yet.
                </p>
              ) : (
                belongs
                  .filter((group) => group.items.length)
                  .map(({ label, icon: Icon, base, items }) => (
                    <div className="member-profile-belongs" key={label}>
                      <h3>
                        <Icon size={15} aria-hidden="true" />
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
            <section className="member-profile-card" aria-labelledby="profile-posts">
              <h2 id="profile-posts">
                <MessageSquareText size={17} aria-hidden="true" />
                Recent posts
              </h2>
              {profile.recentPosts.length === 0 ? (
                <p className="member-profile-muted">No posts yet.</p>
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
          </div>
        </>
      )}
    </div>
  );
}
