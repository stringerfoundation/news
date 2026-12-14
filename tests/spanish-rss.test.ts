import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { load } from 'cheerio';
import { EDITIONS } from '../reader-locales.ts';
import { validateEditionFeed } from '../published-feed.ts';
import { embedAtomstrHeadlines } from '../scripts/collect-atomstr.ts';
import { firstScreenHeadlines } from '../scripts/first-screen-headlines.ts';
import { spanishRssPublishers } from '../sources/es-rss.ts';

test('Spanish RSS and RDF sources publish only credited headline links and dates alongside mirrors', async t => {
  const root = await mkdtemp(join(tmpdir(), 'spanish-feed-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  await mkdir(join(root, 'es'));
  const html = join(root, 'es/index.html');
  await writeFile(html, '<html><body></body></html>');
  const editions = EDITIONS.filter(edition => edition.locale === 'es');
  const stamp = '2026-01-01T10:00:00.000Z';
  const mirror = {status: 'success' as const, attemptedAt: stamp, lastSuccessAt: stamp, error: null,
    stories: [{title: 'Mirror', url: 'https://elpais.com/fixture', publishedAt: stamp, summary: '', image: null}]};
  const item = (link: string) => `<item><title>Fixture</title><link>${link}</link><pubDate>${stamp}</pubDate>
    <description>Excluded summary</description><enclosure type="image/jpeg" url="https://example.org/photo.jpg"/></item>`;
  await embedAtomstrHeadlines(root, async () => ({'es-el-pais': mirror}), editions, async (url, options) => {
    const source = spanishRssPublishers.find(source => source.url === url)!;
    assert.deepEqual(options?.allowedHosts, [new URL(url).hostname]);
    const items = item(source.homepage + 'fixture') + item('https://outside.example/other');
    return source.id === 'es-dw' ? `<rdf:RDF>${items}</rdf:RDF>` : `<rss><channel>${items}</channel></rss>`;
  });
  const result = async () => validateEditionFeed(JSON.parse(await readFile(join(root, 'es/headlines.json'), 'utf8')), 'es');
  const feed = await result();
  const embedded = JSON.parse(load(await readFile(html, 'utf8'))('#atomstr-headlines').text());
  const first = await firstScreenHeadlines(root, 'es', feed);
  assert.equal(feed.sources['es-el-pais']!.stories[0]!.atomstr, true);
  for (const {id, name, homepage} of spanishRssPublishers) {
    const stories = [{title: 'Fixture', url: homepage + 'fixture', publishedAt: stamp, summary: '', image: null, headlineOnly: true}];
    assert.deepEqual(feed.sources[id]!.stories, stories);
    assert.deepEqual(embedded[id].stories, stories);
    assert.ok(first.some(story => story.url === homepage + 'fixture' && story.source === name));
  }
  await embedAtomstrHeadlines(root, async () => ({}), editions, async () => '<rss><channel><title>Empty</title></channel></rss>');
  const empty = await result();
  for (const {id} of spanishRssPublishers) {
    assert.equal(empty.sources[id]!.status, 'failure');
    assert.equal(empty.sources[id]!.lastSuccessAt, null);
  }
});
