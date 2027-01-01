import { z } from 'zod';
import { PAGE_SIZE } from '../../components/pageSize';
import { optionalAuthRequest } from '../../auth/session';

const contentField = z
  .string()
  .trim()
  .min(1, 'Enter a message.')
  .max(5000, 'Use 5,000 characters or fewer.');
const authorNameField = z
  .string()
  .trim()
  .min(1, 'Enter the name to display.')
  .max(120, 'Use 120 characters or fewer.');
const recipientIdField = z.string().uuid('Choose a valid recipient.');

export const RECIPIENT_TYPES = ['MEMBER', 'GROUP', 'DEPARTMENT', 'FELLOWSHIP'] as const;
export type RecipientType = (typeof RECIPIENT_TYPES)[number];

/** The most people and groups one recognition can name. */
export const MAX_RECOGNISED = 20;

const recipientRef = z.object({ type: z.enum(RECIPIENT_TYPES), id: recipientIdField });
export type RecipientRef = z.infer<typeof recipientRef>;
const recipientRefs = z
  .array(recipientRef)
  .min(1, 'Choose who you are recognising.')
  .max(MAX_RECOGNISED, `Choose up to ${MAX_RECOGNISED}.`);

const recognitionFields = {
  content: contentField,
  recipients: recipientRefs,
};

// Signed-in members are named from their profile, so a named submission may leave authorName out.
export const recognitionSubmissionSchema = z.discriminatedUnion('anonymous', [
  z.object({ ...recognitionFields, anonymous: z.literal(true) }),
  z.object({
    ...recognitionFields,
    anonymous: z.literal(false),
    authorName: authorNameField.optional(),
  }),
]);

export const feedbackSubmissionSchema = z.discriminatedUnion('anonymous', [
  z.object({ content: contentField, anonymous: z.literal(true) }),
  z.object({
    content: contentField,
    anonymous: z.literal(false),
    authorName: authorNameField.optional(),
  }),
]);

const pageSchema = <T extends z.ZodType>(itemSchema: T) =>
  z.object({
    items: z.array(itemSchema),
    nextOffset: z.number().int().nonnegative().nullable(),
  });

const recipientSchema = z
  .object({
    id: z.string().uuid(),
    name: z.string().optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
  })
  .transform((item) => ({
    ...item,
    name: item.name ?? `${item.firstName ?? ''} ${item.lastName ?? ''}`.trim(),
  }));
export type RecognitionRecipient = z.infer<typeof recipientSchema>;

const namedRecipient = z.object({
  type: z.enum(RECIPIENT_TYPES),
  id: z.string().uuid(),
  name: z.string(),
});
export type NamedRecipient = z.infer<typeof namedRecipient>;

const recognitionSchema = z
  .object({
    id: z.string().uuid(),
    content: z.string(),
    authorName: z.string().nullable(),
    /** Everyone together: the first one's type and id, with all their names. */
    recipient: namedRecipient,
    recipients: z.array(namedRecipient).optional(),
    /** Only for whoever gave it. */
    canEdit: z.boolean().optional(),
    canAddRecipients: z.boolean().optional(),
    /** For whoever gave it, and feed moderators. */
    canDelete: z.boolean().optional(),
    createdAt: z.string(),
  })
  .transform((item) => ({
    ...item,
    recipients: item.recipients?.length ? item.recipients : [item.recipient],
    canEdit: item.canEdit ?? false,
    canAddRecipients: item.canAddRecipients ?? false,
    canDelete: item.canDelete ?? false,
  }));
export type Recognition = z.infer<typeof recognitionSchema>;
export type RecognitionPage = z.infer<ReturnType<typeof pageSchema<typeof recognitionSchema>>>;

const feedbackSchema = z.object({
  id: z.string().uuid(),
  content: z.string(),
  authorName: z.string().nullable(),
  createdAt: z.string(),
});
export type Feedback = z.infer<typeof feedbackSchema>;
export type FeedbackPage = z.infer<ReturnType<typeof pageSchema<typeof feedbackSchema>>>;

/** Members (never yourself, when signed in), groups, departments or fellowships matching a name. */
export async function searchRecognitionRecipients(
  query: string,
  offset = 0,
  type: RecipientType = 'MEMBER',
) {
  const search = query.trim();
  if (search.length < 2) throw new Error('Enter at least two characters to search.');
  const params = new URLSearchParams({
    q: search,
    offset: String(offset),
    limit: String(PAGE_SIZE),
  });
  if (type !== 'MEMBER') params.set('type', type);
  const result = await optionalAuthRequest<unknown>(`recognitions/recipients?${params}`);
  return pageSchema(recipientSchema).parse(result);
}

// Signed in, these say which recognitions you can add people to.
/** given: ones you wrote. received: ones naming you, or a group you belong to. */
export type RecognitionView = 'all' | 'given' | 'received';

export async function getRecognitions(
  offset = 0,
  view: RecognitionView = 'all',
): Promise<RecognitionPage> {
  const params = new URLSearchParams({ offset: String(offset), limit: String(PAGE_SIZE) });
  if (view !== 'all') params.set('view', view);
  const result = await optionalAuthRequest<unknown>(`recognitions?${params}`);
  return pageSchema(recognitionSchema).parse(result);
}

export async function getRecognition(id: string): Promise<Recognition> {
  const result = await optionalAuthRequest<unknown>(`recognitions/${encodeURIComponent(id)}`);
  return recognitionSchema.parse(result);
}

/** Names more people or groups. Ones already named are skipped. */
export const recognitionUpdateSchema = z.object({
  content: contentField,
  recipients: z.array(recipientRef).max(MAX_RECOGNISED),
});

/** Only its author: a new message, and people or groups to add. */
export async function updateRecognition(
  id: string,
  values: z.input<typeof recognitionUpdateSchema>,
) {
  const result = await optionalAuthRequest<unknown>(
    `recognitions/${encodeURIComponent(id)}`,
    'PATCH',
    recognitionUpdateSchema.parse(values),
  );
  return recognitionSchema.parse(result);
}

export async function submitRecognition(values: z.input<typeof recognitionSubmissionSchema>) {
  const submission = recognitionSubmissionSchema.parse(values);
  const result = await optionalAuthRequest<unknown>('recognitions', 'POST', submission);
  return recognitionSchema.parse(result);
}

/** For whoever gave it, and feed moderators. */
export async function deleteRecognition(id: string) {
  await optionalAuthRequest<unknown>(`recognitions/${encodeURIComponent(id)}`, 'DELETE');
}

export async function submitFeedback(values: z.input<typeof feedbackSubmissionSchema>) {
  const submission = feedbackSubmissionSchema.parse(values);
  const result = await optionalAuthRequest<unknown>('feedback', 'POST', submission);
  return z.null().parse(result);
}

export async function getFeedback(
  request: <T>(path: string, method: 'GET' | 'POST' | 'PATCH', body?: object) => Promise<T>,
  offset = 0,
): Promise<FeedbackPage> {
  const params = new URLSearchParams({ offset: String(offset), limit: String(PAGE_SIZE) });
  const result = await request<unknown>(`feedback?${params}`, 'GET');
  return pageSchema(feedbackSchema).parse(result);
}
