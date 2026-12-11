import { z } from 'zod';
import {
  RECIPIENT_TYPES,
  type Recognition,
  submitRecognition,
} from '../../../common/recognition-feedback/api/recognition-feedback';
import { useRecipientSearch } from '../useRecipientSearch';
import { RecipientSearch } from './RecipientSearch';
import { useProfileName } from '../../../common/recognition-feedback/useProfileName';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { applyServerErrors, formErrorMessage } from '../../../common/auth/formErrors';
import { recipientLabels } from '../format';
import { FormError } from '../../../common/components/FormError';
import { AuthorFields } from '../../../common/recognition-feedback/components/AuthorFields';

const recognitionFormSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Write your recognition message.')
    .max(5000, 'Use 5,000 characters or fewer.'),
  anonymous: z.boolean(),
  authorName: z.string().trim().max(120, 'Use 120 characters or fewer.'),
  recipientType: z.enum(RECIPIENT_TYPES),
  recipientId: z.string().min(1, 'Choose who you are recognising.'),
});

export type RecognitionForm = z.infer<typeof recognitionFormSchema>;

export function RecognitionForm({ onSubmitted }: { onSubmitted: (item: Recognition) => void }) {
  const profileName = useProfileName();
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    setError: setFieldError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RecognitionForm>({
    resolver: zodResolver(recognitionFormSchema),
    defaultValues: {
      content: '',
      anonymous: false,
      authorName: '',
      recipientType: 'MEMBER',
      recipientId: '',
    },
  });
  const recipientType = useWatch({ control, name: 'recipientType' });
  const anonymous = useWatch({ control, name: 'anonymous' });
  const recipientId = useWatch({ control, name: 'recipientId' });
  const recipientSearch = useRecipientSearch(recipientType, () =>
    setValue('recipientId', '', { shouldValidate: false }),
  );

  async function submit(values: RecognitionForm) {
    if (!values.anonymous && !profileName && !values.authorName) {
      setFieldError('authorName', { message: 'Add your name, or share anonymously.' });
      return;
    }
    try {
      const item = await submitRecognition(
        values.anonymous
          ? {
              content: values.content,
              anonymous: true,
              recipientType: values.recipientType,
              recipientId: values.recipientId,
            }
          : {
              content: values.content,
              anonymous: false,
              ...(profileName ? {} : { authorName: values.authorName }),
              recipientType: values.recipientType,
              recipientId: values.recipientId,
            },
      );
      onSubmitted(item);
      reset({
        content: '',
        anonymous: false,
        authorName: '',
        recipientType: values.recipientType,
        recipientId: '',
      });
      recipientSearch.reset();
      toast.success('Your recognition has been shared.');
    } catch (failure) {
      applyServerErrors(failure, ['content', 'authorName', 'recipientId'], setFieldError);
      toast.error(
        formErrorMessage(failure, 'Your recognition could not be shared.', [
          'content',
          'authorName',
          'recipientId',
        ]),
      );
    }
  }

  return (
    <form className="recognition-form recognition-panel" onSubmit={handleSubmit(submit)} noValidate>
      <div>
        <h2>Recognise someone</h2>
        <p>
          Celebrate a person, group, department or house fellowship for the difference they make.
        </p>
      </div>
      <fieldset className="recognition-type-picker">
        <legend>Who are you recognising?</legend>
        {RECIPIENT_TYPES.map((type) => (
          <label key={type} className={recipientType === type ? 'is-selected' : undefined}>
            <input
              type="radio"
              value={type}
              {...register('recipientType')}
              onInput={() => {
                recipientSearch.setQuery('');
                recipientSearch.clear();
              }}
            />
            {recipientLabels[type].tab}
          </label>
        ))}
      </fieldset>
      <RecipientSearch
        search={recipientSearch}
        recipientType={recipientType}
        recipientId={recipientId}
        invalid={Boolean(errors.recipientId)}
        onChoose={(id) => setValue('recipientId', id, { shouldValidate: true })}
      />
      <FormError id="recognition-recipient-error" message={errors.recipientId?.message} />
      <label htmlFor="recognition-content">Your message</label>
      <textarea
        id="recognition-content"
        rows={5}
        maxLength={5000}
        {...register('content')}
        aria-invalid={Boolean(errors.content)}
        aria-describedby={`recognition-content-help${errors.content ? ' recognition-content-error' : ''}`}
        placeholder="Thank you for…"
      />
      <p className="recognition-hint" id="recognition-content-help">
        Recognitions are shared with the church family.
      </p>
      <FormError id="recognition-content-error" message={errors.content?.message} />
      <AuthorFields
        prefix="recognition"
        profileName={profileName}
        anonymous={anonymous}
        register={register}
        error={errors.authorName?.message}
      />
      <button className="btn" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Sharing…' : 'Share recognition'}
      </button>
    </form>
  );
}
