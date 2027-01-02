import { Section } from '../../pages/LegalPage';

/** Who sees your information, who helps us look after it, and for how long. */
export function PrivacySharing() {
  return (
    <>
      <Section id="who-can-see-it" title="Who can see what you share">
        <ul>
          <li>
            <strong>Other members</strong> see your name (with your title, if you choose), gender,
            profile photo and bio in the church directory. They see your email address, phone number
            and occupation only if you choose to show them. You can change this in your profile at
            any time.
          </li>
          <li>
            <strong>Posts and comments</strong> on the community feed are seen by members. Posts on
            group, department and fellowship walls are seen by the people who can view that wall.
          </li>
          <li>
            <strong>Prayer requests</strong> go to the church&rsquo;s prayer team, who are asked to
            keep them confidential. <strong>Counselling requests</strong> go only to authorised
            counselling staff.
          </li>
          <li>
            <strong>In the Help Bank</strong>, offers are public once the Help Bank team approves
            them, but show only your first name. The WhatsApp number or email address you give for
            an offer is shown only to people who say they&rsquo;re interested in it, and the person
            who shared it sees their name, email address and message. Other visitors see only how
            many people are interested and how many were helped, never who. Requests for help are
            private to the Help Bank team and the pastor.
          </li>
          <li>
            <strong>Leaders</strong> see the members of the groups, departments and fellowships they
            lead.
          </li>
          <li>
            <strong>Church administrators</strong> can see what they need for their role, such as
            member records, new-member follow-up or reports. Each permission is given separately,
            and changes are logged.
          </li>
        </ul>
        <p>
          People you block can&rsquo;t see that you blocked them. When you report something, the
          person isn&rsquo;t told who reported it.
        </p>
      </Section>

      <Section id="who-helps-us" title="Services that help us">
        <p>
          We use trusted services to run the website and the app. They handle information only on
          our instructions and must keep it secure. Some may store it outside the UK. Where they do,
          the transfer is protected by UK adequacy regulations or the UK&rsquo;s approved contract
          terms.
        </p>
        <ul>
          <li>
            <strong>Railway:</strong> hosts the website, the app&rsquo;s system and its database
          </li>
          <li>
            <strong>Our email provider:</strong> sends account, notification and newsletter emails
          </li>
          <li>
            <strong>Cloud file storage:</strong> holds profile photos and other pictures that are
            uploaded
          </li>
          <li>
            <strong>Stripe:</strong> processes online gifts
          </li>
          <li>
            <strong>Expo, Apple and Google:</strong> deliver notifications to your phone
          </li>
          <li>
            <strong>Grafana:</strong> collects error and performance reports so we can fix problems
          </li>
        </ul>
        <p>
          Some pages also load things from other companies. The Bible reader gets Bible text from
          YouVersion, sermons and livestreams play through YouTube&rsquo;s privacy-enhanced mode,
          and our fonts come from Google Fonts. When your browser loads these, the company can see
          your IP address. We don&rsquo;t send them your account details.
        </p>
        <p>
          We may also share information when the law requires it, or to protect someone from serious
          harm, in line with our safeguarding duties.
        </p>
      </Section>

      <Section id="how-long" title="How long we keep it">
        <ul>
          <li>
            <strong>Your account</strong> is kept until you delete it. Deleting it removes your
            account and personal details for good. Anything you posted stays, shown as a deactivated
            account, so conversations still make sense.
          </li>
          <li>
            <strong>Unfinished sign-ups:</strong> if you start creating an account but don&rsquo;t
            finish, we email you up to two reminders, then delete the details you gave us after 30
            days.
          </li>
          <li>
            <strong>Form submissions, prayer and counselling requests, and questions</strong> are
            kept only as long as we need them for the reason you gave them to us, and are reviewed
            regularly.
          </li>
          <li>
            <strong>Giving records</strong> are kept for as long as the law requires for financial
            records.
          </li>
          <li>
            <strong>Help Bank offers and requests</strong> are kept until you delete your account,
            so the Help Bank team can look into any problem. Closing an offer takes it off the
            listings straight away.
          </li>
          <li>
            <strong>Newsletter details</strong> are kept until you unsubscribe.
          </li>
          <li>
            <strong>Records of changes made by administrators, and reports</strong> are kept so we
            can show how the church&rsquo;s information was handled.
          </li>
        </ul>
      </Section>
    </>
  );
}
