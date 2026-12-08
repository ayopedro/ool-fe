import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { church } from '../data/site';
import './ChurchPages.css';
import './Privacy.css';

const EMAIL = 'info@rccgsouthampton.org';
/** Keep in step with TERMS_VERSION in the API: changing it asks everyone to agree again. */
const UPDATED = '5 December 2026';

const sections: { id: string; title: string }[] = [
  { id: 'about', title: 'About these terms' },
  { id: 'your-account', title: 'Your account' },
  { id: 'community', title: 'Our community guidelines' },
  { id: 'not-allowed', title: 'What isn’t allowed' },
  { id: 'reporting', title: 'Reporting and blocking' },
  { id: 'what-you-post', title: 'What you post' },
  { id: 'giving', title: 'Giving' },
  { id: 'church-content', title: 'Sermons and church content' },
  { id: 'the-service', title: 'The website and app' },
  { id: 'ending', title: 'Leaving, and suspended accounts' },
  { id: 'changes', title: 'Changes to these terms' },
  { id: 'contact', title: 'Contact us' },
];

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="privacy-section" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{title}</h2>
      {children}
    </section>
  );
}

/**
 * The terms of use and community guidelines for the website and the Oasis
 * Connect app. Everyone agrees to them when they sign up.
 */
export function Terms() {
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Terms">
        <h1>Terms of use</h1>
        <p>
          The ground rules for using this website and the Oasis Connect app, so that everyone can
          share safely.
        </p>
      </div>
      <div className="section privacy-page">
        <p className="privacy-updated">Last updated {UPDATED}</p>
        <p className="privacy-lead">
          The website and app are a place for our church family to pray for, encourage and look
          after one another. By creating an account you agree to these terms. Please read them,
          especially the community guidelines: they apply to everything you post.
        </p>

        <nav className="privacy-contents" aria-label="On this page">
          <h2>On this page</h2>
          <ol>
            {sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>{section.title}</a>
              </li>
            ))}
          </ol>
        </nav>

        <Section id="about" title="About these terms">
          <p>
            The website and the Oasis Connect app are run by {church.name}, {church.location}, a
            parish of The Redeemed Christian Church of God, at {church.address}. “We” and “us” in
            these terms means the church.
          </p>
          <p>
            These terms cover your account, the things you share and how you use the website and
            app. Our{' '}
            <Link className="link" to="/privacy">
              privacy policy
            </Link>{' '}
            explains how we look after your personal information.
          </p>
        </Section>

        <Section id="your-account" title="Your account">
          <ul>
            <li>
              Accounts are for adults. Children’s and youth ministry is handled separately by the
              church, with parents and guardians involved.
            </li>
            <li>
              Use your real name, and keep your account to yourself. Don’t share your password or
              sign in as someone else.
            </li>
            <li>
              You are responsible for what is posted from your account. If you think someone else
              has used it, change your password and tell us.
            </li>
          </ul>
        </Section>

        <Section id="community" title="Our community guidelines">
          <p>
            We want everyone to feel welcome and safe. When you post, comment, reply or message:
          </p>
          <ul>
            <li>
              <strong>Be kind.</strong> Speak to others as you would face to face in church, with
              patience and respect, even when you disagree.
            </li>
            <li>
              <strong>Keep confidences.</strong> Prayer requests and personal news are shared in
              trust. Don’t pass them on outside the app or share someone else’s story without their
              permission.
            </li>
            <li>
              <strong>Think about who will see it.</strong> Posts can be seen by other members of
              the church, your groups or your departments. Don’t post anything you wouldn’t want
              them to read.
            </li>
            <li>
              <strong>Look out for one another.</strong> If something worries you, report it rather
              than replying in anger.
            </li>
          </ul>
        </Section>

        <Section id="not-allowed" title="What isn’t allowed">
          <p>
            <strong>We do not tolerate objectionable content or abusive behaviour.</strong> Do not
            post, share or send anything that:
          </p>
          <ul>
            <li>bullies, harasses, threatens, intimidates or shames anyone</li>
            <li>
              is hateful or demeaning about anyone because of their race, ethnicity, nationality,
              sex, disability, age or any other part of who they are
            </li>
            <li>is sexual, pornographic, violent or graphic</li>
            <li>
              puts anyone at risk, including children or vulnerable adults, or encourages self-harm
            </li>
            <li>
              shares someone’s private information, photos or contact details without their
              permission
            </li>
            <li>pretends to be someone else, or misleads people</li>
            <li>advertises, sells, asks for money for yourself or others, or is spam</li>
            <li>is illegal, or breaks someone else’s rights, such as copyright</li>
          </ul>
          <p>
            If you break these rules, we may remove what you posted and suspend or close your
            account, without warning when we need to keep people safe. Where the law requires it, or
            someone is at risk, we may pass information to the police or other authorities, in line
            with our safeguarding policy.
          </p>
        </Section>

        <Section id="reporting" title="Reporting and blocking">
          <ul>
            <li>
              <strong>Report</strong> a post, reply, comment or person from its menu (⋯) in the app
              or on the website. Reports go to the church team, and the person isn’t told who
              reported them.
            </li>
            <li>
              We aim to look at every report within 24 hours. We will remove anything that breaks
              these terms and act against the account that posted it.
            </li>
            <li>
              <strong>Block</strong> someone to stop seeing their posts, replies and comments. They
              aren’t told. You can unblock them at any time from your profile.
            </li>
            <li>
              If someone is in danger, call 999. For safeguarding concerns, contact the church
              directly.
            </li>
          </ul>
        </Section>

        <Section id="what-you-post" title="What you post">
          <p>
            What you write and the photos you share stay yours. By posting them, you allow the
            church to show them to the people you shared them with, in the website, the app, emails
            and notifications, for as long as they stay posted.
          </p>
          <p>
            Only post photos and words you have the right to share. You can edit or delete your own
            posts. Church administrators can remove anything that breaks these terms.
          </p>
        </Section>

        <Section id="giving" title="Giving">
          <p>
            Gifts are made on our website through Stripe, a secure payment service. We never see or
            store your card details. If you made a mistake with a gift, please contact us as soon as
            you can.
          </p>
        </Section>

        <Section id="church-content" title="Sermons and church content">
          <p>
            Sermons, devotionals, music and other church material in the website and app are for
            your own encouragement. Please share links to them freely, but don’t copy, change or
            sell them without our permission.
          </p>
        </Section>

        <Section id="the-service" title="The website and app">
          <p>
            The website and app are free, and run by the church with the help of volunteers. We work
            hard to keep them running and accurate, but we can’t promise they will always be
            available or free of mistakes, and we may change or remove features.
          </p>
          <p>
            Please don’t try to break, overload or get round the security of the website or app, or
            collect information about other members.
          </p>
          <p>
            Nothing in these terms takes away rights you have by law. These terms are governed by
            the law of England and Wales.
          </p>
        </Section>

        <Section id="ending" title="Leaving, and suspended accounts">
          <p>
            You can delete your account at any time from your profile, in the app or on the website.
            If we suspend or close your account and you think we got it wrong, please contact us and
            we will look at it again.
          </p>
        </Section>

        <Section id="changes" title="Changes to these terms">
          <p>
            If we change these terms, we will update this page and the date at the top. If the
            changes matter, we will ask you to agree to them again in the app.
          </p>
        </Section>

        <Section id="contact" title="Contact us">
          <address className="privacy-contact">
            {church.name}
            <br />
            {church.address}
            <br />
            <a className="link" href={`mailto:${EMAIL}?subject=Terms%20of%20use`}>
              {EMAIL}
            </a>
          </address>
        </Section>
      </div>
    </>
  );
}
