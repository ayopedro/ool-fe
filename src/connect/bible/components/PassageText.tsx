import type { PassageBlock } from '../../../common/bible/api/bible';

/** Renders a passage as headings and paragraphs with superscript verse numbers. No HTML is injected. */
export function PassageText({ blocks, reference }: { blocks: PassageBlock[]; reference: string }) {
  return (
    <div className="passage-text" aria-label={reference}>
      {blocks.map((block, index) =>
        block.kind === 'heading' ? (
          <h3 key={index} className="passage-heading">
            {block.text}
          </h3>
        ) : (
          <p key={index} className={`passage-para passage-${block.style}`}>
            {block.segments.map((segment, position) => {
              const words = segment.wj ? (
                <span className="passage-wj">{segment.text}</span>
              ) : (
                segment.text
              );
              return (
                <span key={position}>
                  {segment.verse && (
                    <sup className="passage-verse" id={`v${segment.verse}`}>
                      {segment.verse}
                    </sup>
                  )}
                  {segment.em ? <em>{words}</em> : words}
                </span>
              );
            })}
          </p>
        ),
      )}
    </div>
  );
}
