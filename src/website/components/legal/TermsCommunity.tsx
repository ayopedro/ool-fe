import { Link } from 'react-router-dom';
import { useChurchProfile } from '../../../common/settings/churchProfile';
import { Section } from '../../pages/LegalPage';

/** Your account and how we treat one another. */
export function TermsCommunity() {
  const church = useChurchProfile();
  return (
    <>
      <Section id="about" title="About these terms">
        <p>
          The website and the Oasis Connect app are run by {church.name}, {church.town}, a parish of
          The Redeemed Christian Church of God, at {church.address}. “We” and “us” in these terms
          means the church.
        </p>
        <p>
          These terms cover your account, the things you share and how you use the website and app.
          Our{' '}
          <Link className="link" to="/privacy">
            privacy policy
          </Link>{' '}
          explains how we look after your personal information.
        </p>
      </Section>

      <Section id="your-account" title="Your account">
        <ul>
          <li>
            You need to be 15 or older to have an account. Parents can add younger children to their
            own profile instead, and give them their own account once they turn 15.
          </li>
          <li>
            Use your real name, and keep your account to yourself. Don&rsquo;t share your password
            or sign in as someone else.
          </li>
          <li>
            You are responsible for what is posted from your account. If you think someone else has
            used it, change your password and tell us.
          </li>
        </ul>
      </Section>

      <Section id="community" title="Our community guidelines">
        <p>We want everyone to feel welcome and safe. When you post, comment, reply or message:</p>
        <ul>
          <li>
            <strong>Be kind.</strong> Speak to others as you would face to face in church, with
            patience and respect, even when you disagree.
          </li>
          <li>
            <strong>Keep confidences.</strong> Prayer requests and personal news are shared in
            trust. Don&rsquo;t pass them on outside the app or share someone else&rsquo;s story
            without their permission.
          </li>
          <li>
            <strong>Think about who will see it.</strong> Posts can be seen by other members of the
            church, or of your groups, departments or house fellowships. Don&rsquo;t post anything
            you wouldn&rsquo;t want them to read.
          </li>
          <li>
            <strong>Look out for one another.</strong> If something worries you, report it rather
            than replying in anger.
          </li>
        </ul>
      </Section>

      <Section id="not-allowed" title="What isn&rsquo;t allowed">
        <p>
          <strong>We do not tolerate objectionable content or abusive behaviour.</strong> Do not
          post, share or send anything that:
        </p>
        <ul>
          <li>bullies, harasses, threatens, intimidates or shames anyone</li>
          <li>
            is hateful or demeaning about anyone because of their race, ethnicity, nationality, sex,
            disability, age or any other part of who they are
          </li>
          <li>is sexual, pornographic, violent or graphic</li>
          <li>
            puts anyone at risk, including children or vulnerable adults, or encourages self-harm
          </li>
          <li>
            shares someone&rsquo;s private information, photos or contact details without their
            permission
          </li>
          <li>pretends to be someone else, or misleads people</li>
          <li>
            advertises, sells, asks for money for yourself or others, or is spam (offering things in
            the Help Bank is the exception, under its own terms below)
          </li>
          <li>is illegal, or breaks someone else&rsquo;s rights, such as copyright</li>
        </ul>
        <p>
          If you break these rules, we may remove what you posted and suspend or close your account,
          without warning when we need to keep people safe. Where the law requires it, or someone is
          at risk, we may pass information to the police or other authorities, in line with our
          safeguarding policy.
        </p>
      </Section>

      <Section id="reporting" title="Reporting and blocking">
        <ul>
          <li>
            <strong>Report</strong> a post, reply, comment or person from its menu (⋯) in the app or
            on the website. Reports go to the church team, and the person isn&rsquo;t told who
            reported them.
          </li>
          <li>
            We aim to look at every report within 24 hours. We will remove anything that breaks
            these terms and act against the account that posted it.
          </li>
          <li>
            <strong>Block</strong> someone to stop seeing their posts, replies and comments. They
            aren&rsquo;t told. You can unblock them at any time from your profile.
          </li>
          <li>
            If someone is in danger, call 999. For safeguarding concerns, contact the church
            directly.
          </li>
        </ul>
      </Section>
    </>
  );
}
