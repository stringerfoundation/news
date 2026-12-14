import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { mkdir, symlink, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { finalizePublicFeeds, localizedCycle, publishThumbnails, readPublicThumbnail, shouldPublishEdition } from '../deploy/linux-feed/publication.ts';
import { sourcesForLocale } from '../edition-sources.ts';
import { validateSnapshot } from '../news-model.ts';
import { EDITIONS } from '../reader-locales.ts';

test('publisher sends only bounded WebP thumbnails matching the public digest', async t => {
  const site = await mkdtemp(join(tmpdir(), 'thumbnail-check-'));
  t.after(() => rm(site, {recursive: true, force: true}));
  await mkdir(join(site, 'assets/headline-thumbnails'), {recursive: true});
  const image = sharp({create: {width: 2, height: 2, channels: 3, background: 'white'}});
  const webp = await image.webp().toBuffer();
  const stage = async (data: Buffer) => {
    const path = `assets/headline-thumbnails/${createHash('sha256').update(data).digest('hex')}.webp`;
    await writeFile(join(site, path), data);
    return path;
  };
  const path = await stage(webp);
  assert.deepEqual(await readPublicThumbnail(site, path), new Uint8Array(webp));
  await assert.rejects(readPublicThumbnail(site, '../private'), /path/);
  await assert.rejects(readPublicThumbnail(site, await stage(Buffer.alloc(131073))), /size/);
  await assert.rejects(readPublicThumbnail(site, await stage(await image.png().toBuffer())), /format/);
  await writeFile(join(site, path), 'changed');
  await assert.rejects(readPublicThumbnail(site, path), /digest/);
  await rm(join(site, path));
  await writeFile(join(site, 'other'), webp);
  await symlink(join(site, 'other'), join(site, path));
  await assert.rejects(readPublicThumbnail(site, path), {code: 'ELOOP'});
});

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
  await publishThumbnails(cache, endpoint, [], async () => assert.fail('Unexpected thumbnail upload'));
  await publish();
  assert.deepEqual(uploads, [image]);

  const file = join(cache, 'kv-thumbnail-uploads.json');
  await writeFile(file, JSON.stringify({endpoint, uploads: [[image, Date.now() - 86_400_000]]}));
  await publish();
  assert.deepEqual(uploads, [image, image]);
});

test('only an edition change or a due verification timestamp requires a write', () => {
  const at = (hours: number) => new Date(Date.UTC(2026, 11, 7) + hours * 3_600_000).toISOString();
  const previous = {
    generatedAt: at(0),
    sources: {wire: {attemptedAt: at(0), lastSuccessAt: at(0), status: 'success' as const, error: null, stories: []}},
  };
  const checked = (hours: number) => ({
    generatedAt: at(hours),
    sources: {wire: {...previous.sources.wire, attemptedAt: at(hours), lastSuccessAt: at(hours)}},
  });
  assert.equal(shouldPublishEdition(checked(0.5), undefined, true), true);
  assert.equal(shouldPublishEdition(checked(0.5), previous, true), false);
  assert.equal(shouldPublishEdition(checked(1.5), previous, true), true);
  assert.equal(shouldPublishEdition(checked(6), previous, false), true);
  const failed = checked(0.5);
  assert.equal(shouldPublishEdition({...failed, sources: {wire: {...failed.sources.wire, status: 'failure'}}}, previous, true), true);
  assert.equal(shouldPublishEdition(
    {...checked(0.5), sources: {stringer: checked(0.5).sources.wire}},
    {...previous, sources: {stringer: previous.sources.wire}}, true,
  ), true);
  assert.equal(localizedCycle(Date.parse(at(5.5))), localizedCycle(Date.parse(at(0))));
  assert.equal(localizedCycle(Date.parse(at(6))), localizedCycle(Date.parse(at(0))) + 1);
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
