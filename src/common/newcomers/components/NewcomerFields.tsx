import { HEARD_FROM, INTERESTS } from '../api/newcomers';
import type { NewcomerDetails } from '../api/newcomers';

/** The fields shared by the public form and the team's "Add a new member" form. */
export function NewcomerFields({
  value,
  onChange,
  team = false,
}: {
  value: NewcomerDetails;
  onChange: (next: NewcomerDetails) => void;
  team?: boolean;
}) {
  const set = <K extends keyof NewcomerDetails>(key: K, next: NewcomerDetails[K]) =>
    onChange({ ...value, [key]: next });
  const interests = value.interests ?? [];
  return (
    <>
      <div className="newcomer-row">
        <label>
          First name
          <input
            value={value.firstName}
            onChange={(event) => set('firstName', event.target.value)}
            maxLength={100}
            required
            autoComplete={team ? 'off' : 'given-name'}
            placeholder="Thomas"
          />
        </label>
        <label>
          Last name
          <input
            value={value.lastName}
            onChange={(event) => set('lastName', event.target.value)}
            maxLength={100}
            required
            autoComplete={team ? 'off' : 'family-name'}
            placeholder="Didymus"
          />
        </label>
      </div>
      <div className="newcomer-row">
        <label>
          Email
          <input
            placeholder="you@example.com"
            type="email"
            value={value.email ?? ''}
            onChange={(event) => set('email', event.target.value)}
            maxLength={254}
            autoComplete={team ? 'off' : 'email'}
          />
        </label>
        <label>
          Phone
          <input
            placeholder="e.g. 07700 900123"
            type="tel"
            value={value.phone ?? ''}
            onChange={(event) => set('phone', event.target.value)}
            maxLength={40}
            autoComplete={team ? 'off' : 'tel'}
          />
        </label>
      </div>
      <p className="newcomer-hint">
        {team
          ? 'Add an email address or phone number.'
          : 'Give us at least one way to get in touch.'}
      </p>
      <div className="newcomer-row">
        <label>
          Area <span className="newcomer-optional">Optional</span>
          <input
            value={value.area ?? ''}
            onChange={(event) => set('area', event.target.value)}
            maxLength={120}
            placeholder="e.g. Portswood"
          />
        </label>
        <label>
          How {team ? 'did they' : 'did you'} hear about us?{' '}
          <span className="newcomer-optional">Optional</span>
          <select
            value={value.heardFrom ?? ''}
            onChange={(event) => set('heardFrom', event.target.value || null)}
          >
            <option value="">Choose one</option>
            {HEARD_FROM.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      </div>
      <fieldset className="newcomer-interests">
        <legend>
          {team ? 'They’re interested in' : 'I’d like to know more about'}{' '}
          <span className="newcomer-optional">Optional</span>
        </legend>
        {INTERESTS.map((item) => (
          <label
            key={item.value}
            className={interests.includes(item.value) ? 'is-selected' : undefined}
          >
            <input
              type="checkbox"
              checked={interests.includes(item.value)}
              onChange={(event) =>
                set(
                  'interests',
                  event.target.checked
                    ? [...interests, item.value]
                    : interests.filter((entry) => entry !== item.value),
                )
              }
            />
            {item.label}
          </label>
        ))}
      </fieldset>
      <label className="newcomer-check">
        <input
          type="checkbox"
          checked={value.wantsVisit ?? false}
          onChange={(event) => set('wantsVisit', event.target.checked)}
        />
        <span>
          <strong>
            {team ? 'They’d like a call or visit' : 'I’d like someone to call or visit me'}
          </strong>
          <small>
            {team
              ? 'The follow-up team will arrange it.'
              : 'Someone from our welcome team will be in touch.'}
          </small>
        </span>
      </label>
      <label>
        {team ? 'Prayer request' : 'How can we pray for you?'}{' '}
        <span className="newcomer-optional">Optional</span>
        <textarea
          placeholder="Anything you’d like us to pray about"
          rows={3}
          value={value.prayerRequest ?? ''}
          onChange={(event) => set('prayerRequest', event.target.value)}
          maxLength={2000}
        />
      </label>
      <label>
        {team ? 'Anything else' : 'Anything else you’d like us to know?'}{' '}
        <span className="newcomer-optional">Optional</span>
        <textarea
          placeholder="Anything else you’d like us to know"
          rows={2}
          value={value.message ?? ''}
          onChange={(event) => set('message', event.target.value)}
          maxLength={2000}
        />
      </label>
      <label className={`newcomer-check is-account${value.createAccount ? ' is-on' : ''}`}>
        <input
          type="checkbox"
          checked={value.createAccount ?? false}
          onChange={(event) => set('createAccount', event.target.checked)}
        />
        <span>
          <strong>
            {team
              ? 'They asked for an Oasis Connect account'
              : 'Create an Oasis Connect account for me'}
          </strong>
          <small>
            {team
              ? 'Only if they asked for an Oasis Connect account. They’ll get an email to choose a password and finish their profile. Needs an email address.'
              : 'We’ll email you a link to choose a password and finish your profile, so you can join groups, share prayer requests and keep up with church news.'}
          </small>
        </span>
      </label>
    </>
  );
}
