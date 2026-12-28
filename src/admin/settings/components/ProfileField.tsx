import type { UseFormReturn } from 'react-hook-form';
import { FormError } from '../../../common/components/FormError';
import type { ChurchProfileForm } from '../churchProfileForm';

type Name =
  | 'name'
  | 'formalName'
  | 'venueName'
  | 'streetAddress'
  | 'town'
  | 'postcode'
  | 'email'
  | 'mapUrl'
  | 'foundedYear';

type Props = {
  form: UseFormReturn<ChurchProfileForm>;
  name: Name;
  label: string;
  hint?: string;
  placeholder?: string;
  type?: 'text' | 'email' | 'url';
  inputMode?: 'numeric';
};

/** One labelled text field of the church profile, with any hint beside its label and its error. */
export function ProfileField({
  form,
  name,
  label,
  hint,
  placeholder,
  type = 'text',
  inputMode,
}: Props) {
  const message = form.formState.errors[name]?.message;
  const errorId = `church-profile-${name}-error`;
  return (
    <label>
      <span>
        {label} {hint && <span className="church-settings-hint">{hint}</span>}
      </span>
      <input
        type={type}
        inputMode={inputMode}
        placeholder={placeholder}
        aria-invalid={Boolean(message)}
        aria-describedby={message ? errorId : undefined}
        {...form.register(name)}
      />
      <FormError id={errorId} message={message} />
    </label>
  );
}
