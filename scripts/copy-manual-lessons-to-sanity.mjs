// One-off: copies the house fellowship and Sunday school manual lessons from Oasis Connect into
// the content editor (Sanity), keeping each lesson's id so quizzes and scores stay attached.
// Running it again updates the copies; it never deletes anything.
//
//   API_URL=https://api.example.org SANITY_PROJECT_ID=abc123 SANITY_DATASET=production \
//   SANITY_TOKEN=<a token with Editor access> node scripts/copy-manual-lessons-to-sanity.mjs [--dry-run]
//
// Create the token at sanity.io/manage → your project → API → Tokens (Editor). Delete it afterwards.
import { randomUUID } from 'node:crypto';
import { createClient } from '@sanity/client';

const { API_URL, SANITY_PROJECT_ID, SANITY_DATASET, SANITY_TOKEN } = process.env;
const dryRun = process.argv.includes('--dry-run');
if (!API_URL || !SANITY_PROJECT_ID || !SANITY_DATASET || (!SANITY_TOKEN && !dryRun)) {
  console.error(
    'Set API_URL, SANITY_PROJECT_ID, SANITY_DATASET and SANITY_TOKEN (not needed with --dry-run).',
  );
  process.exit(1);
}

const manuals = [
  { manual: 'fellowship', path: 'fellowship-manual' },
  { manual: 'sunday-school', path: 'sunday-school-manual' },
];

/** Plain text to rich text: each non-empty line becomes a paragraph. */
function blocks(text) {
  return String(text ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => ({
      _type: 'block',
      _key: randomUUID().slice(0, 12),
      style: 'normal',
      markDefs: [],
      children: [
        {
          _type: 'span',
          _key: randomUUID().slice(0, 12),
          text: line,
          marks: [],
        },
      ],
    }));
}

async function lessons(path) {
  const response = await fetch(`${API_URL.replace(/\/+$/, '')}/${path}/lessons`);
  if (!response.ok) throw new Error(`${path}: ${response.status} ${response.statusText}`);
  const json = await response.json();
  return Array.isArray(json) ? json : json.data;
}

const client = createClient({
  projectId: SANITY_PROJECT_ID,
  dataset: SANITY_DATASET,
  apiVersion: '2025-02-19',
  token: SANITY_TOKEN,
  useCdn: false,
});
let total = 0;
for (const { manual, path } of manuals) {
  const items = await lessons(path);
  console.log(`${manual}: ${items.length} lessons`);
  if (dryRun || !items.length) {
    total += items.length;
    continue;
  }
  const transaction = client.transaction();
  for (const lesson of items) {
    transaction.createOrReplace({
      _id: lesson.id,
      _type: 'manualLesson',
      manual,
      title: lesson.title,
      startYear: lesson.startYear,
      position: lesson.position,
      body: blocks(lesson.content),
    });
  }
  await transaction.commit();
  total += items.length;
}
console.log(
  dryRun
    ? `Dry run: ${total} lessons would be copied.`
    : `Copied ${total} lessons. They now show from the content editor.`,
);
