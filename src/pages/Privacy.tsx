import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { church } from '../data/site';
import './ChurchPages.css';
import './Privacy.css';

const EMAIL = 'info@rccgsouthampton.org';
const UPDATED = '5 December 2026';

const sections: { id: string; title: string }[] = [
  { id: 'who-we-are', title: 'Who we are' },
  { id: 'what-we-collect', title: 'What we collect' },
  {
    id: 'faith-and-health',
    title: 'Faith, health and other sensitive information',
  },
  { id: 'how-we-use-it', title: 'How we use it, and why we’re allowed to' },
  { id: 'who-can-see-it', title: 'Who can see what you share' },
  { id: 'who-helps-us', title: 'Services that help us' },
  { id: 'how-long', title: 'How long we keep it' },
  { id: 'your-choices', title: 'Your choices and rights' },
  { id: 'keeping-it-safe', title: 'Keeping it safe' },
  { id: 'children', title: 'Children and young people' },
  { id: 'changes', title: 'Changes to this policy' },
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
 * How the church handles personal information on the website and in the
 * Oasis Connect app. Written for church members and visitors, in plain words.
 */
export function Privacy() {
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Privacy">
        <h1>Your privacy</h1>
        <p>
          How {church.name} looks after the information you share with us on this website and in the
          Oasis Connect app.
        </p>
      </div>
      <div className="section privacy-page">
        <p className="privacy-updated">Last updated {UPDATED}</p>
        <p className="privacy-lead">
          We are a church family, and we want you to feel safe sharing with us. We only ask for what
          we need to welcome you, keep in touch and care for one another. We never sell your
          information or use it for advertising.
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

        <Section id="who-we-are" title="Who we are">
          <p>
            {church.name}, {church.location}, is a parish of The Redeemed Christian Church of God.
            We meet at {church.address}.
          </p>
          <p>
            We are responsible for the personal information collected through this website and the
            Oasis Connect app. In data protection law we are the “controller”. This policy covers
            both, and the emails and notifications they send.
          </p>
          <p>
            Questions about your information? Email{' '}
            <a className="link" href={`mailto:${EMAIL}?subject=Data%20protection`}>
              {EMAIL}
            </a>{' '}
            with “Data protection” in the subject line.
          </p>
        </Section>

        <Section id="what-we-collect" title="What we collect">
          <h3>When you create an account</h3>
          <p>
            Your name, email address and password. We store the password in scrambled (hashed) form,
            so no one at the church can read it.
          </p>
          <h3>Your profile</h3>
          <p>
            Anything you choose to add: phone number, gender, profile photo, date of birth and
            wedding date. We use your date of birth for birthday celebrations (only if you turn them
            on) and for anonymous age-group figures. We never show your age to other members.
          </p>
          <h3>Taking part in church life</h3>
          <ul>
            <li>
              Posts, comments, replies and reactions on the community feed and on group, department
              and fellowship walls
            </li>
            <li>
              The groups, departments and home fellowships you join or ask to join, and rotas you
              are put on
            </li>
            <li>Prayer requests, testimonies and questions for the pastor or Sunday school</li>
            <li>Offers and requests in the Help Bank</li>
            <li>Bible trivia answers and quiz results</li>
            <li>Reports you make about posts or people, and the people you block</li>
          </ul>
          <h3>Forms you fill in, with or without an account</h3>
          <ul>
            <li>
              <strong>New here:</strong> your name, how to contact you, the area you live in, how
              you heard about us, what you’re interested in, and anything else you tell us
            </li>
            <li>
              <strong>Prayer and counselling requests:</strong> your email address, optionally your
              name, and what you choose to share
            </li>
            <li>
              <strong>Feedback and questions:</strong> what you write, and your name and email
              address if you give them
            </li>
            <li>
              <strong>Newsletter:</strong> your email address and when you confirmed it
            </li>
          </ul>
          <h3>Giving</h3>
          <p>
            Online gifts are paid through Stripe on its secure page. Your card or bank details go
            straight to Stripe and we never see them. Stripe tells us the amount, what the gift is
            for, and the name and email address you give it, so we can keep accurate records.
          </p>
          <h3>The Oasis Connect app</h3>
          <ul>
            <li>
              If you allow notifications, a code that lets us send notifications to your phone, and
              whether it is an iPhone or Android phone
            </li>
            <li>
              Photos only when you pick one for your profile. The app never looks through your photo
              library.
            </li>
            <li>
              If you turn on Face ID or fingerprint unlock, your phone does the check. Your face or
              fingerprint never leaves your phone and we never receive it.
            </li>
          </ul>
          <h3>Technical information</h3>
          <p>
            When something goes wrong, the website and the system behind it record errors and how
            long pages take to load, so we can fix problems. We keep you signed in using your
            browser’s storage. We don’t use advertising or tracking cookies.
          </p>
        </Section>

        <Section id="faith-and-health" title="Faith, health and other sensitive information">
          <p>
            Because we are a church, being part of Oasis Connect shows that you are connected with a
            Christian church. The law treats religious belief as a “special category” of information
            that needs extra care. Prayer and counselling requests can also include details about
            health, family or other private matters.
          </p>
          <p>
            As a not-for-profit body with a religious aim, we may use this information about our
            members and the people in regular contact with us, for the church’s work. We never share
            it outside the church without your permission. When you write a prayer or counselling
            request, please share only what you are comfortable with.
          </p>
        </Section>

        <Section id="how-we-use-it" title="How we use it, and why we’re allowed to">
          <div className="privacy-table-wrap">
            <table className="privacy-table">
              <thead>
                <tr>
                  <th scope="col">What we do</th>
                  <th scope="col">Why we are allowed to</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Run your account, the community feed, walls, groups and the app</td>
                  <td>
                    Our legitimate interest in building up and connecting the church family, which
                    you sign up for
                  </td>
                </tr>
                <tr>
                  <td>Welcome new people and follow up visitors</td>
                  <td>Our legitimate interest in welcoming and caring for people who contact us</td>
                </tr>
                <tr>
                  <td>Pray for you, offer counselling and pastoral care</td>
                  <td>Your request, and our work as a religious not-for-profit body</td>
                </tr>
                <tr>
                  <td>Send the newsletter, weekly summary and reminder emails</td>
                  <td>Your consent. You can unsubscribe at any time.</td>
                </tr>
                <tr>
                  <td>Send app notifications</td>
                  <td>Your consent, which you give and can withdraw in your phone’s settings</td>
                </tr>
                <tr>
                  <td>Show your birthday or wedding anniversary to members</td>
                  <td>Your consent, which you can turn off in your profile</td>
                </tr>
                <tr>
                  <td>Process gifts and keep giving records</td>
                  <td>To complete your gift, and our legal duty to keep financial records</td>
                </tr>
                <tr>
                  <td>
                    Deal with reports, keep the community safe, and keep a record of who changed
                    what
                  </td>
                  <td>
                    Our legitimate interest in safeguarding and in keeping the system secure, and
                    any legal duties we have
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </Section>

        <Section id="who-can-see-it" title="Who can see what you share">
          <ul>
            <li>
              <strong>Other members</strong> see your name, gender and profile photo in the church
              directory. They see your email address and phone number only if you choose to show
              them. You can change this in your profile at any time.
            </li>
            <li>
              <strong>Posts and comments</strong> on the community feed are seen by members. Posts
              on group, department and fellowship walls are seen by the people who can view that
              wall.
            </li>
            <li>
              <strong>Prayer requests</strong> go to the church’s prayer team, who are asked to keep
              them confidential. <strong>Counselling requests</strong> go only to authorised
              counselling staff.
            </li>
            <li>
              <strong>Leaders</strong> see the members of the groups, departments and fellowships
              they lead.
            </li>
            <li>
              <strong>Church administrators</strong> can see what they need for their role, such as
              member records, new-member follow-up or reports. Each permission is given separately,
              and changes are logged.
            </li>
          </ul>
          <p>
            People you block can’t see that you blocked them. When you report something, the person
            isn’t told who reported it.
          </p>
        </Section>

        <Section id="who-helps-us" title="Services that help us">
          <p>
            We use trusted services to run the website and the app. They handle information only on
            our instructions and must keep it secure. Some may store it outside the UK. Where they
            do, the transfer is protected by UK adequacy regulations or the UK’s approved contract
            terms.
          </p>
          <ul>
            <li>
              <strong>Railway:</strong> hosts the website, the app’s system and its database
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
              <strong>Grafana:</strong> collects error and performance reports so we can fix
              problems
            </li>
          </ul>
          <p>
            Some pages also load things from other companies. The Bible reader gets Bible text from
            YouVersion, sermons and livestreams play through YouTube’s privacy-enhanced mode, and
            our fonts come from Google Fonts. When your browser loads these, the company can see
            your IP address. We don’t send them your account details.
          </p>
          <p>
            We may also share information when the law requires it, or to protect someone from
            serious harm, in line with our safeguarding duties.
          </p>
        </Section>

        <Section id="how-long" title="How long we keep it">
          <ul>
            <li>
              <strong>Your account</strong> is kept until you delete it. Deleting it removes your
              account and personal details for good. Anything you posted stays, shown as a
              deactivated account, so conversations still make sense.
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
              <strong>Newsletter details</strong> are kept until you unsubscribe.
            </li>
            <li>
              <strong>Records of changes made by administrators, and reports</strong> are kept so we
              can show how the church’s information was handled.
            </li>
          </ul>
        </Section>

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
              Choose which notifications and emails you get. Every email has an unsubscribe link.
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
            If you’re unhappy with how we have handled your information, please tell us first so we
            can put it right. You can also complain to the Information Commissioner’s Office at{' '}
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
            volunteers and staff can only see what their role needs, and administrators’ changes are
            logged. In the app you can add Face ID or fingerprint unlock. No system is perfectly
            secure. If we ever discover a breach that puts you at risk, we will tell you and the
            Information Commissioner’s Office as the law requires.
          </p>
        </Section>

        <Section id="children" title="Children and young people">
          <p>
            Oasis Connect is designed for adults. Children’s and youth ministry is handled by the
            church separately, under our safeguarding arrangements and with parents’ or guardians’
            involvement. If you believe a child has given us information without a parent’s or
            guardian’s knowledge, please contact us and we will deal with it.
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
            {church.name}, {church.location}
            <br />
            {church.address}
            <br />
            <a className="link" href={`mailto:${EMAIL}?subject=Data%20protection`}>
              {EMAIL}
            </a>
          </address>
        </Section>
      </div>
    </>
  );
}
