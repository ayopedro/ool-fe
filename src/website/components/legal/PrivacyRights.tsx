import { Link } from 'react-router-dom';
import { fallbackProfile } from '../../../common/data/site';
import { useChurchProfile } from '../../../common/settings/churchProfile';
import { Section } from '../../pages/LegalPage';

/** Your rights, keeping information safe, and how to reach us. */
export function PrivacyRights() {
  const church = useChurchProfile();
  const EMAIL = church.email || fallbackProfile.email;
  return (
    <>
      <Section id="your-choices" title="Your choices and rights">
        <p>You can do much of this yourself:</p>
        <ul>
          <li>
            Change your details, photo and what members can see in{' '}
            <Link className="link" to="/portal/profile">
              your profile
            </Link>
          </li>
          <li>
            Choose which notifications and emails you get. Every newsletter, weekly summary and
            event reminder has an unsubscribe link.
          </li>
          <li>Block people, and report posts or people that worry you</li>
          <li>
            <Link className="link" to="/portal/delete-account">
              Delete your account
            </Link>{' '}
            on the website or from the app
          </li>
        </ul>
        <p>You also have the right to:</p>
        <ul>
          <li>ask for a copy of the information we hold about you</li>
          <li>ask us to correct it, or to delete it</li>
          <li>ask us to limit how we use it, or object to how we use it</li>
          <li>receive information you gave us in a form you can take elsewhere</li>
          <li>withdraw your consent at any time, where we rely on it</li>
        </ul>
        <p>
          To use any of these rights, email{' '}
          <a className="link" href={`mailto:${EMAIL}?subject=Data%20protection`}>
            {EMAIL}
          </a>
          . We will reply within one month.
        </p>
        <p>
          If you&rsquo;re unhappy with how we have handled your information, please tell us first so
          we can put it right. You can also complain to the Information Commissioner&rsquo;s Office
          at{' '}
          <a
            className="link"
            href="https://ico.org.uk/make-a-complaint/"
            target="_blank"
            rel="noreferrer"
          >
            ico.org.uk
          </a>{' '}
          or on 0303 123 1113.
        </p>
      </Section>

      <Section id="keeping-it-safe" title="Keeping it safe">
        <p>
          Information is sent over encrypted connections and passwords are stored hashed. Church
          volunteers and staff can only see what their role needs, and administrators&rsquo; changes
          are logged. In the app you can add Face ID or fingerprint unlock. No system is perfectly
          secure. If we ever discover a breach that puts you at risk, we will tell you and the
          Information Commissioner&rsquo;s Office as the law requires.
        </p>
      </Section>

      <Section id="children" title="Children and young people">
        <p>
          You need to be 15 or older to have an account. Parents and guardians can add their
          children to their own profile with a name, birthday (the day and month, not the year), age
          range and gender. Only the child&rsquo;s parents or guardians on Oasis Connect and church
          admins who look after member records can see them. A parent can choose to share a
          child&rsquo;s birthday with the church, so members can celebrate it: other members then
          see the child&rsquo;s name, the day and month of their birthday and who their parents are,
          never the year or their age. Sharing can be turned off at any time. A parent can remove a
          child at any time. When a child is 15 to 17, a parent can give them their own account,
          which takes their birthday and age range with it; if they already have an account,
          they&rsquo;re asked to confirm they&rsquo;re that parent&rsquo;s child first. Either way,
          they stay in their family on their parents&rsquo; profiles. Children&rsquo;s and youth
          ministry is otherwise handled by the church separately, under our safeguarding
          arrangements. If you believe a child has given us information without a parent&rsquo;s or
          guardian&rsquo;s knowledge, please contact us and we will deal with it.
        </p>
      </Section>

      <Section id="changes" title="Changes to this policy">
        <p>
          We will update this page when the way we handle information changes, and change the date
          at the top. If a change affects you significantly, we will tell you in the app or by
          email.
        </p>
      </Section>

      <Section id="contact" title="Contact us">
        <address className="privacy-contact">
          {church.name}, {church.town}
          <br />
          {church.address}
          <br />
          <a className="link" href={`mailto:${EMAIL}?subject=Data%20protection`}>
            {EMAIL}
          </a>
        </address>
      </Section>
    </>
  );
}
