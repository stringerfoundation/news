import assert from 'node:assert/strict';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { EDITIONS } from '../reader-locales.ts';
import { overlayFeed } from '../scripts/overlay-feed.ts';

const edition = EDITIONS.find(item => item.locale === 'fr')!;
const sourceId = 'fr-le-monde';
const timestamp = (day: string) => `2026-11-${day}T12:00:00Z`;
function packageFor(day: string) {
  const at = timestamp(day);
  return {generatedAt: at, sources: {[sourceId]: {status: 'success', attemptedAt: at, lastSuccessAt: at, error: null,
    stories: [{title: `Headline ${day}`, url: `https://example.org/story-${day}`, summary: '', publishedAt: at, image: null}]}}};
}

async function site(root: string, app: string, day: string) {
  await mkdir(join(root, 'fr'), {recursive: true});
  await writeFile(join(root, 'app.js'), app);
  await writeFile(join(root, 'fr', 'index.html'), '<script id="atomstr-headlines" type="application/json">{}</script>');
  await writeFile(join(root, 'fr', 'headlines.json'), JSON.stringify(packageFor(day)));
}

test('release and feed publication orders keep the new reader and newest feed', async t => {
  const root = await mkdtemp(join(tmpdir(), 'feed-release-order-'));
  t.after(() => rm(root, {recursive: true, force: true}));

  // Feed first, then a reader release built from an older feed snapshot.
  const feedFirst = join(root, 'feed-first');
  const hourlyCandidate = join(root, 'hourly-candidate');
  const releaseCandidate = join(root, 'release-candidate');
  await site(feedFirst, 'old-reader', '01');
  await site(hourlyCandidate, 'old-reader', '02');
  await overlayFeed(feedFirst, hourlyCandidate, [edition]);
  await site(releaseCandidate, 'new-reader', '01');
  const release = join(root, 'release');
  await cp(releaseCandidate, release, {recursive: true});
  await overlayFeed(release, feedFirst, [edition]);
  assert.equal(await readFile(join(release, 'app.js'), 'utf8'), 'new-reader');
  assert.equal(JSON.parse(await readFile(join(release, 'fr', 'headlines.json'), 'utf8')).generatedAt, timestamp('02'));

  // Reader release first, followed by another scheduled feed refresh.
  const releaseFirst = join(root, 'release-first');
  const prior = join(root, 'prior');
  await site(prior, 'old-reader', '01');
  await site(releaseFirst, 'new-reader', '02');
  await overlayFeed(releaseFirst, prior, [edition]);
  const laterCandidate = join(root, 'later-candidate');
  await site(laterCandidate, 'old-reader', '03');
  await overlayFeed(releaseFirst, laterCandidate, [edition]);
  assert.equal(await readFile(join(releaseFirst, 'app.js'), 'utf8'), 'new-reader');
  assert.equal(JSON.parse(await readFile(join(releaseFirst, 'fr', 'headlines.json'), 'utf8')).generatedAt, timestamp('03'));
});
