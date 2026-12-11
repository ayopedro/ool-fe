import type { UseFormRegister } from 'react-hook-form';
import { FormError } from '../../components/FormError';

/** "Share anonymously" as one checkbox. Signed-in members are named from their profile; visitors type a name. */
export function AuthorFields({
  prefix,
  profileName,
  anonymous,
  register,
  error,
}: {
  prefix: string;
  profileName: string | null;
  anonymous: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  register: UseFormRegister<any>;
  error?: string;
}) {
  return (
    <div className="recognition-attribution">
      <label className="recognition-anonymous">
        <input type="checkbox" {...register('anonymous')} />
        <span>
          <strong>Share anonymously</strong>
          <small>
            {anonymous
              ? 'Your name won’t be shown or stored.'
              : profileName
                ? `Shared as ${profileName}.`
                : 'Leave unticked to add your name.'}
          </small>
        </span>
      </label>
      {!anonymous && !profileName && (
        <>
          <label htmlFor={`${prefix}-author-name`}>Your name</label>
          <input
            id={`${prefix}-author-name`}
            maxLength={120}
            {...register('authorName')}
            autoComplete="name"
            placeholder="Thomas Didymus"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? `${prefix}-author-name-error` : undefined}
          />
          <FormError id={`${prefix}-author-name-error`} message={error} />
        </>
      )}
    </div>
  );
}
