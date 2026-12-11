export function FormError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <span className="form-field-error" id={id} role="alert">
      {message}
    </span>
  ) : null;
}
