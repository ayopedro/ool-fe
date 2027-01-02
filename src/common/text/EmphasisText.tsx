import { parseEmphasis } from './emphasis';

/** Shows text with its **bold** parts in bold. */
export function EmphasisText({ text }: { text: string }) {
  return (
    <>
      {parseEmphasis(text).map((segment, index) =>
        segment.bold ? <strong key={index}>{segment.text}</strong> : segment.text,
      )}
    </>
  );
}
