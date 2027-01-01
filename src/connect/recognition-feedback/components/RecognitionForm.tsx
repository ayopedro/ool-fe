import { useState } from 'react';
import { z } from 'zod';
import {
  MAX_RECOGNISED,
  RECIPIENT_TYPES,
  type Recognition,
  submitRecognition,
} from '../../../common/recognition-feedback/api/recognition-feedback';
import { RecipientPicker } from './RecipientPicker';
import { useProfileName } from '../../../common/recognition-feedback/useProfileName';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { applyServerErrors, formErrorMessage } from '../../../common/auth/formErrors';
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
  recipients: z
    .array(z.object({ type: z.enum(RECIPIENT_TYPES), id: z.string(), name: z.string() }))
    .min(1, 'Choose who you are recognising.')
    .max(MAX_RECOGNISED, `Choose up to ${MAX_RECOGNISED}.`),
});

export type RecognitionForm = z.infer<typeof recognitionFormSchema>;

export const RECOGNITION_INTRO =
  'Celebrate people, groups, departments or house fellowships for the difference they make. You can name several in one recognition.';

/** `inModal` leaves the heading to the modal. */
export function RecognitionForm({
  onSubmitted,
  inModal = false,
}: {
  onSubmitted: (item: Recognition) => void;
  inModal?: boolean;
}) {
  const profileName = useProfileName();
  const {
    register,
    handleSubmit,
    reset,
    setError: setFieldError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RecognitionForm>({
    resolver: zodResolver(recognitionFormSchema),
    defaultValues: {
      content: '',
      anonymous: false,
      authorName: '',
      recipients: [],
    },
  });
  const anonymous = useWatch({ control, name: 'anonymous' });
  const [pickerKey, setPickerKey] = useState(0);

  async function submit(values: RecognitionForm) {
    if (!values.anonymous && !profileName && !values.authorName) {
      setFieldError('authorName', { message: 'Add your name, or share anonymously.' });
      return;
    }
    const recipients = values.recipients.map(({ type, id }) => ({ type, id }));
    try {
      const item = await submitRecognition(
        values.anonymous
          ? { content: values.content, anonymous: true, recipients }
          : {
              content: values.content,
              anonymous: false,
              ...(profileName ? {} : { authorName: values.authorName }),
              recipients,
            },
      );
      onSubmitted(item);
      reset({ content: '', anonymous: false, authorName: '', recipients: [] });
      setPickerKey((key) => key + 1);
      toast.success('Your recognition has been shared.');
    } catch (failure) {
      applyServerErrors(failure, ['content', 'authorName', 'recipients'], setFieldError);
      toast.error(
        formErrorMessage(failure, 'Your recognition could not be shared.', [
          'content',
          'authorName',
          'recipients',
        ]),
      );
    }
  }

  return (
    <form
      className={`recognition-form recognition-panel${inModal ? ' is-in-modal' : ''}`}
      onSubmit={handleSubmit(submit)}
      noValidate
    >
      {!inModal && (
        <div>
          <h2>Recognise someone</h2>
          <p>{RECOGNITION_INTRO}</p>
        </div>
      )}
      <Controller
        control={control}
        name="recipients"
        render={({ field }) => (
          <RecipientPicker
            key={pickerKey}
            chosen={field.value}
            onChange={field.onChange}
            invalid={Boolean(errors.recipients)}
            errorId="recognition-recipient-error"
          />
        )}
      />
      <FormError id="recognition-recipient-error" message={errors.recipients?.message} />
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
