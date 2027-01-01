/** A PDF an article offers to download: where it is and how big, for the link. */
export type PdfDownload = { url: string; size: string };

/** "10.9 MB" or "240 KB". */
export function formatFileSize(bytes: number) {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1000))} KB`;
}

/**
 * The download link for a PDF uploaded to the studio. Only Sanity's own file host is trusted,
 * and `?dl=` asks it to save the file under its name rather than open it.
 */
export function pdfDownload(
  url: string | null | undefined,
  filename?: string | null,
  bytes?: number | null,
): PdfDownload | null {
  if (!url) return null;
  let address: URL;
  try {
    address = new URL(url);
  } catch {
    return null;
  }
  if (address.protocol !== 'https:' || address.hostname !== 'cdn.sanity.io') return null;
  if (!address.pathname.toLowerCase().endsWith('.pdf')) return null;
  address.searchParams.set('dl', filename?.trim() || '');
  return {
    url: address.toString(),
    size: typeof bytes === 'number' && bytes > 0 ? formatFileSize(bytes) : '',
  };
}
