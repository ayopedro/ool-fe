import { fallbackProfile } from '../../../common/data/site';
import { useChurchProfile } from '../../../common/settings/churchProfile';
import { Section } from '../../pages/LegalPage';
import { EmptyState } from '../../../common/components/StateMessage';

/** Posts, giving, church content and the service itself. */
export function TermsService() {
  const church = useChurchProfile();
  const EMAIL = church.email || fallbackProfile.email;
  return (
    <>
      <Section id="what-you-post" title="What you post">
        <p>
          What you write and the photos you share stay yours. By posting them, you allow the church
          to show them to the people you shared them with, in the website, the app, emails and
          notifications, for as long as they stay posted.
        </p>
        <p>
          Only post photos and words you have the right to share. You can delete your own posts,
          replies and comments at any time; they can&rsquo;t be edited once posted. Church
          administrators can remove anything that breaks these terms.
        </p>
      </Section>

      <Section id="help-bank" title="The Help Bank">
        <p>
          The Help Bank is where members offer items, services and rooms to one another, and ask for
          help privately. Before you first use it, you agree to its own short terms, shown there. In
          summary:
        </p>
        <ul>
          <li>
            Every offer is checked by the Help Bank team before it appears, and shows an honest
            description and a clear price (0 if it&rsquo;s free). It isn&rsquo;t for running a
            business.
          </li>
          <li>
            Everything is arranged between the people involved, offline. The church doesn&rsquo;t
            take payments, check items, or vet services or rooms, and isn&rsquo;t a party to any
            agreement or responsible for what&rsquo;s exchanged.
          </li>
          <li>
            Anything involving children or vulnerable adults follows the church&rsquo;s safeguarding
            policy.
          </li>
          <li>The Help Bank team can ask for changes to an offer, or remove it, at any time.</li>
        </ul>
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
          Sermons, devotionals, music and other church material in the website and app are for your
          own encouragement. Please share links to them freely, but don&rsquo;t copy, change or sell
          them without our permission.
        </p>
      </Section>

      <Section id="the-service" title="The website and app">
        <p>
          The website and app are free, and run by the church with the help of volunteers. We work
          hard to keep them running and accurate, but we can&rsquo;t promise they will always be
          available or free of mistakes, and we may change or remove features.
        </p>
        <p>
          Please don&rsquo;t try to break, overload or get round the security of the website or app,
          or collect information about other members.
        </p>
        <EmptyState size="inline">
          Nothing in these terms takes away rights you have by law. These terms are governed by the
          law of England and Wales.
        </EmptyState>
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
          If we change these terms, we will update this page and the date at the top. If the changes
          matter, we will ask you to agree to them again in the app.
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
    </>
  );
}
