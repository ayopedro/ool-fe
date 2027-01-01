import { FileDown } from 'lucide-react';
import type { Entry } from '../../content/schema';
import './ArticleDownload.css';

/** The article's PDF, when the studio has one for it. */
export function ArticleDownload({ entry }: { entry: Entry }) {
  if (!entry.download) return null;
  return (
    <p className="article-download">
      <a className="btn btn-ghost" href={entry.download} download>
        <FileDown size={20} aria-hidden="true" />
        Download the PDF
        {entry.downloadSize && <span className="article-download-size">{entry.downloadSize}</span>}
      </a>
    </p>
  );
}
