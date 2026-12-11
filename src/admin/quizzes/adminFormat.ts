import { quizLink } from '../../common/quizzes/api/quizzes';
import { toast } from 'sonner';

export const MAX_QUESTIONS = 100;

export function when(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));
}

export async function copyLink(code: string) {
  try {
    await navigator.clipboard.writeText(quizLink(code));
    toast.success('Link copied. Share it with your class.');
  } catch {
    toast.error(`Copy this link: ${quizLink(code)}`);
  }
}
