import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

let server;
let downloads;

before(async () => {
  server = await createServer({ server: { middlewareMode: true }, appType: 'custom' });
  downloads = await server.ssrLoadModule('/src/common/content/downloads.ts');
});

after(async () => {
  await server?.close();
});

const file = 'https://cdn.sanity.io/files/abc123/production/0f1e2d.pdf';

test('an uploaded PDF downloads under its own name, with its size', () => {
  assert.deepEqual(downloads.pdfDownload(file, 'Prophetic Declaration for 2027.pdf', 10_900_000), {
    url: `${file}?dl=Prophetic+Declaration+for+2027.pdf`,
    size: '10.9 MB',
  });
  assert.deepEqual(downloads.pdfDownload(file, null, null), { url: `${file}?dl=`, size: '' });
});

test('only PDFs on Sanity’s file host are offered', () => {
  for (const url of [
    null,
    '',
    'not a url',
    'http://cdn.sanity.io/files/abc/production/x.pdf',
    'https://example.com/files/x.pdf',
    'https://cdn.sanity.io.example.com/x.pdf',
    'https://cdn.sanity.io/files/abc/production/x.docx',
  ])
    assert.equal(downloads.pdfDownload(url, 'x.pdf', 100), null, String(url));
});

test('sizes read as kilobytes or megabytes', () => {
  assert.equal(downloads.formatFileSize(240_000), '240 KB');
  assert.equal(downloads.formatFileSize(120), '1 KB');
  assert.equal(downloads.formatFileSize(1_000_000), '1.0 MB');
});
