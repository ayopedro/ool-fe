import { fallbackProfile } from '../../../common/data/site';
import { useChurchProfile } from '../../../common/settings/churchProfile';
import { Section } from '../../pages/LegalPage';

/** Who we are, what we collect and why. */
export function PrivacyCollection() {
  const church = useChurchProfile();
  const EMAIL = church.email || fallbackProfile.email;
  return (
    <>
      <Section id="who-we-are" title="Who we are">
        <p>
          {church.name}, {church.town}, is a parish of The Redeemed Christian Church of God. We meet
          at {church.address}.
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
          so no one at the church can read it. If you sign in with Google instead, Google tells us
          your name and email address, and we don&rsquo;t receive your Google password. We also
          record which version of these terms you agreed to, and when.
        </p>
        <h3>Your profile</h3>
        <p>
          Your gender, your birthday (the day and month, not the year) and your age range, which we
          ask for when you first sign in, and anything else you choose to add: a title (such as
          Deacon or Dr), a short bio, your occupation, phone number, profile photo, wedding date and
          your spouse&rsquo;s name. We use your gender for men&rsquo;s and women&rsquo;s groups and
          anonymous figures. We use your birthday for birthday celebrations (only if you turn them
          on), and your age range for anonymous age-group figures. We don&rsquo;t keep your year of
          birth, and we never show your age range to other members.
        </p>
        <p>
          If you add a spouse who isn&rsquo;t on Oasis Connect yet, you can give their email
          address. Only you see it, and we use it only to send them the link request when they sign
          up.
        </p>
        <h3>Your children</h3>
        <p>
          If you add your children, their names, birthdays (the day and month, not the year), age
          range and gender. We use them to show you their birthdays, to show their birthday to the
          church if you choose to share it, and to list your children from oldest to youngest. The
          age range also shows when a child is old enough (15) for their own account. See
          &ldquo;Children and young people&rdquo; below for who can see them.
        </p>
        <h3>Taking part in church life</h3>
        <ul>
          <li>
            Posts, comments, replies and reactions on the community feed and on group, department
            and fellowship walls
          </li>
          <li>
            The groups, departments and house fellowships you join or ask to join, and rotas you are
            put on
          </li>
          <li>Prayer requests, testimonies and questions for the pastor or Sunday school</li>
          <li>
            Offers and requests in the Help Bank, the contact details you give for an offer (a
            WhatsApp number or your email address), who showed interest, who an offer went to, and
            when you agreed to the Help Bank terms
          </li>
          <li>Bible trivia answers and quiz results</li>
          <li>Reports you make about posts or people, and the people you block</li>
        </ul>
        <h3>Forms you fill in, with or without an account</h3>
        <ul>
          <li>
            <strong>New here:</strong> your name, how to contact you, the area you live in, how you
            heard about us, what you&rsquo;re interested in, and anything else you tell us
          </li>
          <li>
            <strong>Prayer and counselling requests:</strong> your email address, optionally your
            name, and what you choose to share
          </li>
          <li>
            <strong>Feedback and questions:</strong> what you write, and your name and email address
            if you give them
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
            Photos only when you pick them, for your profile, a post or a Help Bank offer. The app
            never looks through your photo library.
          </li>
          <li>
            If you turn on Face ID or fingerprint unlock, your phone does the check. Your face or
            fingerprint never leaves your phone and we never receive it.
          </li>
        </ul>
        <h3>Technical information</h3>
        <p>
          When something goes wrong, the website and the system behind it record errors and how long
          pages take to load, so we can fix problems. We keep you signed in using your
          browser&rsquo;s storage. We don&rsquo;t use advertising or tracking cookies.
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
          members and the people in regular contact with us, for the church&rsquo;s work. We never
          share it outside the church without your permission. When you write a prayer or
          counselling request, please share only what you are comfortable with.
        </p>
      </Section>

      <Section id="how-we-use-it" title="How we use it, and why we&rsquo;re allowed to">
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
                <td>
                  Run your account, the community feed, walls, groups, the Help Bank and the app
                </td>
                <td>
                  Our legitimate interest in building up and connecting the church family, which you
                  sign up for
                </td>
              </tr>
              <tr>
                <td>
                  Welcome new people and follow up visitors, including a one-off thank-you email on
                  the Sunday evening after you first visit
                </td>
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
                <td>
                  Your consent, which you give and can withdraw in your phone&rsquo;s settings
                </td>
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
                  Deal with reports, keep the community safe, and keep a record of who changed what
                </td>
                <td>
                  Our legitimate interest in safeguarding and in keeping the system secure, and any
                  legal duties we have
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>
    </>
  );
}
