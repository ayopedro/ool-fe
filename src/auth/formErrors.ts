import { ApiError } from './api/auth';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { errorMessage } from '../lib/errors';

export function serverFieldMessage(failure: unknown, field: string) {
  if (
    !(failure instanceof ApiError) ||
    !failure.errors ||
    typeof failure.errors !== 'object' ||
    Array.isArray(failure.errors)
  )
    return undefined;
  const detail: unknown = Reflect.get(failure.errors, field);
  return typeof detail === 'string'
    ? detail
    : Array.isArray(detail)
      ? detail.filter((item): item is string => typeof item === 'string').join(' ') || undefined
      : undefined;
}

export function formErrorMessage(
  failure: unknown,
  fallback: string,
  displayedFields: readonly string[],
) {
  const message = errorMessage(failure, fallback);
  if (
    !(failure instanceof ApiError) ||
    !failure.errors ||
    typeof failure.errors !== 'object' ||
    Array.isArray(failure.errors)
  )
    return message;
  const extra = Object.keys(failure.errors)
    .filter((field) => field !== '$' && !displayedFields.includes(field))
    .map((field) => serverFieldMessage(failure, field))
    .filter(Boolean);
  return extra.length ? `${message} ${extra.join(' ')}` : message;
}

export function applyServerErrors<T extends FieldValues>(
  failure: unknown,
  fields: readonly Path<T>[],
  setError: UseFormSetError<T>,
) {
  let applied = false;
  for (const field of fields) {
    const message = serverFieldMessage(failure, field);
    if (message) {
      setError(field, { type: 'server', message });
      applied = true;
    }
  }
  return applied;
}
