import { useContext, useEffect, useRef, useState } from 'react';
import { Pagination } from '../components/Pagination';
import { Loading } from '../components/Loading';
import { toast } from 'sonner';
import { useForm, useWatch } from 'react-hook-form';
import type { UseFormRegister } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useParams } from 'react-router-dom';
import { ApiError } from '../auth/api';
import { hasAdminScope } from '../auth/permissions';
import { applyServerErrors, formErrorMessage } from '../auth/formErrors';
import { AuthContext, useAuth } from '../auth/useAuth';
import { FormError } from '../components/FormError';
import {
  getFeedback,
  getRecognition,
  getRecognitions,
  RECIPIENT_TYPES,
  searchRecognitionRecipients,
  submitFeedback,
  submitRecognition,
} from '../recognition-feedback/api';
import type {
  FeedbackPage,
  RecipientType,
  Recognition,
  RecognitionPage,
  RecognitionRecipient,
} from '../recognition-feedback/api';
import './ChurchPages.css';
import './RecognitionFeedback.css';

const message = (failure: unknown, fallback: string) =>
  failure instanceof Error ? failure.message : fallback;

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
type RecognitionForm = z.infer<typeof recognitionFormSchema>;

const feedbackFormSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Write your feedback.')
    .max(5000, 'Use 5,000 characters or fewer.'),
  anonymous: z.boolean(),
  authorName: z.string().trim().max(120, 'Use 120 characters or fewer.'),
});
type FeedbackForm = z.infer<typeof feedbackFormSchema>;

const recipientLabels: Record<RecipientType, { tab: string; search: string; noun: string }> = {
  MEMBER: { tab: 'A person', search: 'Search by name', noun: 'a church member' },
  GROUP: { tab: 'A group', search: 'Search groups', noun: 'the group' },
  DEPARTMENT: { tab: 'A department', search: 'Search departments', noun: 'the department' },
  FELLOWSHIP: {
    tab: 'A house fellowship',
    search: 'Search house fellowships',
    noun: 'the house fellowship',
  },
};

/** The signed-in member's display name, or null for visitors. */
function useProfileName() {
  const user = useContext(AuthContext)?.user;
  return user?.profile ? `${user.profile.firstName} ${user.profile.lastName}`.trim() : null;
}

function dateLabel(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(date);
}

export function RecognitionFeedback() {
  const [recognitions, setRecognitions] = useState<RecognitionPage | null>(null);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    getRecognitions(0, controller.signal)
      .then((page) => {
        if (!controller.signal.aborted) setRecognitions(page);
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted)
          setFeedError(message(failure, 'Recognitions could not be loaded.'));
      });
    return () => controller.abort();
  }, [attempt]);

  function retry() {
    setRecognitions(null);
    setFeedError(null);
    setAttempt((value) => value + 1);
  }

  function addRecognition(item: Recognition) {
    setRecognitions(
      (current) =>
        current && {
          ...current,
          items: [item, ...current.items.filter((entry) => entry.id !== item.id)].slice(0, 20),
        },
    );
  }

  return (
    <div className="recognition-feedback">
      <header className="recognition-feedback-header">
        <h1>Recognition &amp; feedback</h1>
        <p>Celebrate someone in our community or share feedback with the church team.</p>
      </header>
      <section
        className="section recognition-feedback-forms"
        aria-label="Recognition and feedback forms"
      >
        <RecognitionForm onSubmitted={addRecognition} />
        <FeedbackForm />
      </section>
      <section className="section recognition-feed" aria-labelledby="recognition-feed-heading">
        <h2 id="recognition-feed-heading">Community recognition</h2>
        <p>Thank-yous from across the church family.</p>
        {feedError ? (
          <div role="alert">
            <p>Recognitions could not be loaded. {feedError}</p>
            <button className="recognition-text-button" type="button" onClick={retry}>
              Try again
            </button>
          </div>
        ) : !recognitions ? (
          <Loading>Loading recognitions…</Loading>
        ) : recognitions.items.length === 0 ? (
          <p>No recognitions have been shared yet.</p>
        ) : (
          <ul className="recognition-list">
            {recognitions.items.map((item) => (
              <RecognitionItem item={item} key={item.id} />
            ))}
          </ul>
        )}
        {recognitions?.nextOffset !== null && recognitions?.nextOffset !== undefined && (
          <RecognitionPagination
            offset={recognitions.nextOffset}
            onLoaded={(page) =>
              setRecognitions(
                (current) =>
                  current && {
                    ...page,
                    items: [
                      ...current.items,
                      ...page.items.filter(
                        (entry) => !current.items.some((existing) => existing.id === entry.id),
                      ),
                    ],
                  },
              )
            }
          />
        )}
      </section>
    </div>
  );
}

function RecognitionForm({ onSubmitted }: { onSubmitted: (item: Recognition) => void }) {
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
        setSearchError(message(failure, 'Search didn’t work. Please try again.'));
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

/** "Share anonymously" as one checkbox. Signed-in members are named from their profile; visitors type a name. */
function AuthorFields({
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

/** Private feedback for the church team. Open to everyone; signed-in members don't need to give their name. */
export function FeedbackForm() {
  const profileName = useProfileName();
  const {
    register,
    handleSubmit,
    reset,
    setError: setFieldError,
    control,
    formState: { errors, isSubmitting },
  } = useForm<FeedbackForm>({
    resolver: zodResolver(feedbackFormSchema),
    defaultValues: { content: '', anonymous: false, authorName: '' },
  });
  const anonymous = useWatch({ control, name: 'anonymous' });
  async function submit(values: FeedbackForm) {
    if (!values.anonymous && !profileName && !values.authorName) {
      setFieldError('authorName', { message: 'Add your name, or send it anonymously.' });
      return;
    }
    try {
      await submitFeedback(
        values.anonymous
          ? { content: values.content, anonymous: true }
          : {
              content: values.content,
              anonymous: false,
              ...(profileName ? {} : { authorName: values.authorName }),
            },
      );
      reset();
      toast.success('Thank you. Your feedback went privately to the church team.');
    } catch (failure) {
      applyServerErrors(failure, ['content', 'authorName'], setFieldError);
      toast.error(
        formErrorMessage(failure, 'Your feedback could not be sent.', ['content', 'authorName']),
      );
    }
  }

  return (
    <form className="feedback-form recognition-panel" onSubmit={handleSubmit(submit)} noValidate>
      <div>
        <h2>Share private feedback</h2>
        <p>
          Tell the church team what’s working and what we could do better. Only authorised staff
          read it.
        </p>
      </div>
      <label htmlFor="feedback-content">Your feedback</label>
      <textarea
        id="feedback-content"
        rows={5}
        maxLength={5000}
        {...register('content')}
        aria-invalid={Boolean(errors.content)}
        aria-describedby={`feedback-content-help${errors.content ? ' feedback-content-error' : ''}`}
      />
      <p className="recognition-hint" id="feedback-content-help">
        This is never shown publicly.
      </p>
      <FormError id="feedback-content-error" message={errors.content?.message} />
      <AuthorFields
        prefix="feedback"
        profileName={profileName}
        anonymous={anonymous}
        register={register}
        error={errors.authorName?.message}
      />
      <button className="btn" type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Send feedback'}
      </button>
    </form>
  );
}

function RecognitionItem({ item }: { item: Recognition }) {
  const recipientLabel = recipientLabels[item.recipient.type]?.noun ?? 'a church member';
  return (
    <li id={`recognition-${item.id}`}>
      <p className="recognition-recipient">
        For {item.recipient.name} <span>· {recipientLabel}</span>
      </p>
      <p className="recognition-content">{item.content}</p>
      <div className="recognition-meta">
        <span>{item.authorName ? `Shared by ${item.authorName}` : 'Shared anonymously'}</span>
        <time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time>
      </div>
    </li>
  );
}

function RecognitionPagination({
  offset,
  onLoaded,
}: {
  offset: number;
  onLoaded: (page: RecognitionPage) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function loadMore() {
    setLoading(true);
    setError(null);
    try {
      onLoaded(await getRecognitions(offset));
    } catch (failure) {
      setError(message(failure, 'More recognitions could not be loaded.'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="recognition-pagination">
      {error && (
        <p className="recognition-error" role="alert">
          {error}
        </p>
      )}
      <button
        className="btn btn-ghost btn-small"
        type="button"
        disabled={loading}
        onClick={loadMore}
      >
        {loading ? 'Loading…' : 'Load more recognitions'}
      </button>
    </div>
  );
}

export function RecognitionDetail() {
  const { id = '' } = useParams();
  const [recognition, setRecognition] = useState<Recognition | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setRecognition(null);
    setError(null);
    getRecognition(id, controller.signal)
      .then((item) => {
        if (!controller.signal.aborted) setRecognition(item);
      })
      .catch((failure: unknown) => {
        if (!controller.signal.aborted)
          setError(message(failure, 'This recognition could not be loaded.'));
      });
    return () => controller.abort();
  }, [id, attempt]);

  return (
    <div className="section recognition-detail">
      <Link className="link" to="/portal/recognition-feedback">
        All recognitions
      </Link>
      <h1>Community recognition</h1>
      {error ? (
        <p className="recognition-error" role="alert">
          This recognition could not be loaded. {error}{' '}
          <button
            className="recognition-text-button"
            type="button"
            onClick={() => {
              setError(null);
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </button>
        </p>
      ) : !recognition ? (
        <Loading>Loading recognition…</Loading>
      ) : (
        <ul className="recognition-list">
          <RecognitionItem item={recognition} />
        </ul>
      )}
    </div>
  );
}

export function FeedbackStaff() {
  const { user, loading: authLoading, error: authError } = useAuth();
  const canRead = hasAdminScope(user, 'feedback:read');
  return (
    <div className="feedback-staff">
      <h1>Private feedback</h1>
      <p>
        These messages are visible only to authorised staff. A name is shown only when the submitter
        chose to provide one.
      </p>
      {authLoading ? (
        <Loading>Checking your access…</Loading>
      ) : authError ? (
        <p className="recognition-error" role="alert">
          {authError}
        </p>
      ) : !canRead ? (
        <p role="alert" className="recognition-error">
          You do not have permission to view private feedback.
        </p>
      ) : (
        <FeedbackList key={user?.id ?? 'staff'} />
      )}
    </div>
  );
}

function FeedbackList() {
  const { request } = useAuth();
  const [page, setPage] = useState<FeedbackPage | null>(null);
  const [offset, setOffset] = useState(0);
  const [history, setHistory] = useState<number[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    getFeedback(request, offset)
      .then((result) => {
        if (active) setPage(result);
      })
      .catch((failure: unknown) => {
        if (active)
          setError(
            failure instanceof ApiError && failure.status === 403
              ? 'You do not have permission to view private feedback.'
              : message(failure, 'Private feedback could not be loaded.'),
          );
      });
    return () => {
      active = false;
    };
  }, [request, offset, attempt]);

  function navigate(next: number, previous: number[]) {
    setPage(null);
    setError(null);
    setHistory(previous);
    setOffset(next);
  }

  return (
    <section className="feedback-list" aria-labelledby="feedback-inbox-heading">
      <h2 id="feedback-inbox-heading">Feedback inbox</h2>
      {error ? (
        <div role="alert">
          <p className="recognition-error">{error}</p>
          <button
            className="recognition-text-button"
            type="button"
            onClick={() => {
              setError(null);
              setPage(null);
              setAttempt((value) => value + 1);
            }}
          >
            Try again
          </button>
        </div>
      ) : !page ? (
        <Loading>Loading private feedback…</Loading>
      ) : page.items.length === 0 ? (
        <p>No feedback has been shared yet.</p>
      ) : (
        <ul>
          {page.items.map((item) => (
            <li key={item.id}>
              <div className="feedback-item-meta">
                <strong>{item.authorName ?? 'Anonymous'}</strong>
                <time dateTime={item.createdAt}>{dateLabel(item.createdAt)}</time>
              </div>
              <p>{item.content}</p>
            </li>
          ))}
        </ul>
      )}
      {page && (
        <Pagination
          page={history.length + 1}
          hasNext={page.nextOffset !== null}
          onPage={(next) =>
            next > history.length + 1
              ? navigate(page.nextOffset!, [...history, offset])
              : navigate(history[history.length - 1], history.slice(0, -1))
          }
        />
      )}
    </section>
  );
}

/** Public page: anyone can send private feedback. */
export function PublicFeedback() {
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Feedback">
        <h1>We’d love to hear from you.</h1>
        <p>Tell us what’s working and what we could do better.</p>
      </div>
      <section className="section public-feedback">
        <FeedbackForm />
      </section>
    </>
  );
}
