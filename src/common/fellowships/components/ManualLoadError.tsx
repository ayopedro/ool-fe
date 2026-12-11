export function ManualLoadError({ error, retry }: { error: string; retry: () => void }) {
  return (
    <div className="fellowship-message fellowship-message-error" role="alert">
      <p>{error}</p>
      <button className="btn btn-small" type="button" onClick={retry}>
        Try again
      </button>
    </div>
  );
}
