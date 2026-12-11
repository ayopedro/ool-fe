import { z } from 'zod';
import { apiRequest } from '../../auth/api/auth';
import { emailField } from '../../auth/formSchemas';

export const counsellingSchema = z.object({
  email: emailField,
  name: z.string().trim().max(120, 'Use no more than 120 characters.'),
  message: z
    .string()
    .trim()
    .min(1, 'Tell us a little about what you would like support with.')
    .max(2000, 'Use no more than 2000 characters.'),
});

export type CounsellingForm = z.infer<typeof counsellingSchema>;
export type CounsellingRequest = {
  id: string;
  email: string;
  name: string | null;
  message: string | null;
  createdAt: string;
};
export type CounsellingPage = {
  items: CounsellingRequest[];
  nextOffset: number | null;
};

export function submitCounsellingRequest(values: CounsellingForm) {
  const { email, name, message } = counsellingSchema.parse(values);
  return apiRequest<null>('counselling/requests', {
    method: 'POST',
    body: { email, message, ...(name ? { name } : {}) },
  });
}
