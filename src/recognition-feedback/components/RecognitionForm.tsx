import { z } from 'zod';
import {
  RECIPIENT_TYPES,
  type Recognition,
  type RecognitionRecipient,
  searchRecognitionRecipients,
  submitRecognition,
} from '../api/recognition-feedback';
import { useProfileName } from '../useProfileName';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState, useRef } from 'react';
import { errorMessage } from '../../lib/errors';
import { toast } from 'sonner';
import { applyServerErrors, formErrorMessage } from '../../auth/formErrors';
import { recipientLabels } from '../format';
import { FormError } from '../../components/FormError';
import { AuthorFields } from './AuthorFields';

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
  const [query, setQuery] = useState('');
  const [recipients, setRecipients] = useState<RecognitionRecipient[]>([]);
  const [recipientOffset, setRecipientOffset] = useState<number | null>(null);
  const [searchedQuery, setSearchedQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const searchVersion = useRef(0);
  const chosen = recipients.find((item) => item.id === recipientId);

  function clearSearch() {
    searchVersion.current += 1;
    setSearching(false);
    setRecipients([]);
    setRecipientOffset(null);
    setSearchedQuery('');
    setSearchError(null);
    setValue('recipientId', '', { shouldValidate: false });
  }

  async function search(offset = 0) {
    const version = ++searchVersion.current;
    setSearchedQuery(query.trim());
    setSearching(true);
    setSearchError(null);
    try {
      const page = await searchRecognitionRecipients(query, offset, recipientType);
      if (searchVersion.current === version) {
        setRecipients((current) => (offset ? [...current, ...page.items] : page.items));
        setRecipientOffset(page.nextOffset);
      }
    } catch (failure) {
      if (searchVersion.current === version)
        setSearchError(errorMessage(failure, 'Search didn’t work. Please try again.'));
    } finally {
      if (searchVersion.current === version) setSearching(false);
    }
  }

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
      setQuery('');
      setRecipients([]);
      setRecipientOffset(null);
      setSearchedQuery('');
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

  const labels = recipientLabels[recipientType];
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
                setQuery('');
                clearSearch();
              }}
            />
            {recipientLabels[type].tab}
          </label>
        ))}
      </fieldset>
      <div className="recognition-recipient-search">
        <label htmlFor="recognition-recipient-search">{labels.search}</label>
        <div className="recognition-search-row">
          <input
            id="recognition-recipient-search"
            type="search"
            value={query}
            maxLength={100}
            onChange={(event) => {
              setQuery(event.target.value);
              clearSearch();
            }}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault();
                if (query.trim().length >= 2) void search();
              }
            }}
            placeholder="Type at least two letters"
          />
          <button
            className="btn btn-small"
            type="button"
            disabled={searching || query.trim().length < 2}
            onClick={() => search()}
          >
            {searching ? 'Searching…' : 'Search'}
          </button>
        </div>
        {searchError && (
          <p role="alert" className="recognition-error">
            {searchError}
          </p>
        )}
        {recipients.length > 0 && (
          <fieldset
            className="recognition-recipient-selection"
            aria-invalid={Boolean(errors.recipientId)}
            aria-describedby={errors.recipientId ? 'recognition-recipient-error' : undefined}
          >
            <legend className="sr-only">Choose who to recognise</legend>
            <ul className="recognition-recipient-results">
              {recipients.map((recipient) => (
                <li key={recipient.id}>
                  <label>
                    <input
                      type="radio"
                      name="recognition-recipient"
                      value={recipient.id}
                      checked={recipient.id === recipientId}
                      onChange={() =>
                        setValue('recipientId', recipient.id, { shouldValidate: true })
                      }
                    />
                    {recipient.name}
                  </label>
                </li>
              ))}
            </ul>
          </fieldset>
        )}
        {recipients.length === 0 &&
          !searching &&
          searchedQuery === query.trim() &&
          searchedQuery.length >= 2 &&
          !searchError && <p>Nothing matches “{searchedQuery}”. Try another name.</p>}
        {recipientOffset !== null && (
          <button
            className="recognition-text-button"
            type="button"
            disabled={searching}
            onClick={() => search(recipientOffset)}
          >
            {searching ? 'Loading…' : 'Show more'}
          </button>
        )}
        {chosen && (
          <p className="recognition-chosen">
            Recognising <strong>{chosen.name}</strong>
          </p>
        )}
      </div>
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
