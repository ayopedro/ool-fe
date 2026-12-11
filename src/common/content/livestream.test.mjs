import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { isStreamUrl, youtubeEmbedUrl } from './livestream.ts';

test('accepts web livestream links', () => {
  assert.equal(isStreamUrl('https://www.youtube.com/watch?v=example'), true);
  assert.equal(isStreamUrl('http://example.org/live'), true);
});

test('rejects empty, malformed and non-web links', () => {
  for (const value of ['', 'not a url', 'https://', 'javascript:alert(1)', 'data:text/html,test']) {
    assert.equal(isStreamUrl(value), false, value);
  }
});

test('embeds supported YouTube video and live link formats', () => {
  const id = 'M7lc1UVf-VE';
  const embed = `https://www.youtube-nocookie.com/embed/${id}`;
  for (const url of [
    `https://www.youtube.com/watch?v=${id}&t=20`,
    `https://m.youtube.com/live/${id}?feature=share`,
    `https://youtu.be/${id}?si=example`,
    `https://youtube.com/embed/${id}`,
    embed,
  ])
    assert.equal(youtubeEmbedUrl(url), embed, url);
});

test('does not embed channel links, invalid video IDs, or lookalike domains', () => {
  for (const url of [
    '',
    'https://youtube.com/channel/UC123/live',
    'https://youtube.com/watch?v=short',
    'https://youtube.com.evil.example/watch?v=M7lc1UVf-VE',
    'https://youtube.com@evil.example/watch?v=M7lc1UVf-VE',
    'javascript:alert(1)',
    'https://example.org/live',
  ])
    assert.equal(youtubeEmbedUrl(url), null, url);
});
