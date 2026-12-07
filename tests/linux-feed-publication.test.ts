import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { finalizePublicFeeds, publishThumbnails } from '../deploy/linux-feed/publication.ts';
import { sourcesForLocale } from '../edition-sources.ts';
import { validateSnapshot } from '../news-model.ts';
import { EDITIONS } from '../reader-locales.ts';

test('thumbnail uploads are reused across publisher runs and refreshed before KV expiry', async t => {
  const cache = await mkdtemp(join(tmpdir(), 'public-feed-thumbnails-'));
  t.after(() => rm(cache, {recursive: true, force: true}));
  const endpoint = 'https://upload.example.org';
  const image = `assets/headline-thumbnails/${'b'.repeat(64)}.webp`;
  const uploads: string[] = [];
  const publish = () => publishThumbnails(cache, endpoint, [image], async path => {
    uploads.push(path);
  });

  await publish();
  await publish();
  assert.deepEqual(uploads, [image]);

  const file = join(cache, 'kv-thumbnail-uploads.json');
  await writeFile(file, JSON.stringify({endpoint, uploads: [[image, Date.now() - 86_400_000]]}));
  await publish();
  assert.deepEqual(uploads, [image, image]);
});

test('Linux publication preserves the English collection time when Stringer was checked last', async t => {
  const site = await mkdtemp(join(tmpdir(), 'public-feed-test-'));
  t.after(() => rm(site, {recursive: true, force: true}));
  const snapshot = validateSnapshot(JSON.parse(await readFile(new URL('../data/news.json', import.meta.url), 'utf8')));
  const collectedAt = '2026-12-04T22:00:02.582Z';
  const stringerAttempt = '2026-12-04T22:00:02.583Z';
  for (const [id, source] of Object.entries(snapshot.sources)) {
    source.attemptedAt = id === 'stringer' ? stringerAttempt : collectedAt;
    if (source.lastSuccessAt) source.lastSuccessAt = source.attemptedAt;
  }
  snapshot.generatedAt = stringerAttempt;
  const english = join(site, 'data/news.json');
  await mkdir(join(site, 'data'));
  await writeFile(english, JSON.stringify(snapshot));
  for (const {path, locale} of EDITIONS.filter(edition => edition.path)) {
    const id = locale === 'sw' ? 'dw' : sourcesForLocale(locale)[0]!.id;
    const source = {
      status: 'success', lastSuccessAt: collectedAt, attemptedAt: collectedAt, error: null,
      stories: [{title: 'Headline', url: 'https://example.org/story', publishedAt: null, image: null, summary: ''}],
    };
    await mkdir(join(site, path));
    await writeFile(join(site, path, 'headlines.json'), JSON.stringify({
      generatedAt: stringerAttempt, sources: {[id]: source},
    }));
  }

  await finalizePublicFeeds(site);

  const finalized = validateSnapshot(JSON.parse(await readFile(english, 'utf8')));
  assert.equal(finalized.generatedAt, stringerAttempt);
  assert.equal(finalized.sources.stringer!.attemptedAt, stringerAttempt);
  assert.equal(JSON.parse(await readFile(join(site, 'fr/headlines.json'), 'utf8')).generatedAt, collectedAt);
});
