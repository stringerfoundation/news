import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { Snapshot } from '../../relay/types.ts';
import { validateSnapshot } from '../../news-model.ts';
import { PUBLIC_FEEDS, isHeadlineThumbnail } from '../../public-assets.ts';
import { readAtomstrSources } from '../../relay/atomstr-reader.ts';
import { collect, fetchText } from '../../scripts/collect.ts';
import { embedAtomstrHeadlines } from '../../scripts/collect-atomstr.ts';
import { embedSwahiliHeadlines } from '../../scripts/collect-swahili.ts';
import { directSnapshot, finalizePublicFeeds, publishThumbnails } from './publication.ts';
import { publishHeadlineThumbnails } from '../../scripts/headline-thumbnails.ts';
import { overlayFeed } from '../../scripts/overlay-feed.ts';

const publicFeedRoot = 'https://stringerjournalism.org/news-assets/';

async function collectFeeds(work: string, thumbnailCache: string) {
  const previous = join(work, 'previous');
  const candidate = join(work, 'candidate');
  for (const site of [previous, candidate]) {
    await mkdir(site, {recursive: true});
    await writeFile(join(site, 'index.html'), '<html><body></body></html>');
  }
  await Promise.all(PUBLIC_FEEDS.map(async path => {
    const body = await fetchText(publicFeedRoot + path, {allowedHosts: ['stringerjournalism.org']});
    for (const site of [previous, candidate]) {
      const file = join(site, path);
      await mkdir(dirname(file), {recursive: true});
      await writeFile(file, body);
      if (path !== 'data/news.json') await writeFile(join(dirname(file), 'index.html'), '<html><body></body></html>');
    }
  }));
  // CDN data may refer to thumbnails from the previous release. Drop those
  // references before the merge, then render new, credited Commons thumbnails.
  for (const site of [previous, candidate]) for (const path of PUBLIC_FEEDS) {
    const file = join(site, path);
    const data = JSON.parse(await readFile(file, 'utf8'));
    delete data.thumbnails;
    await writeFile(file, JSON.stringify(data));
  }
  const english = join(candidate, 'data/news.json');
  const prior = directSnapshot(validateSnapshot(JSON.parse(await readFile(english, 'utf8'))));
  await Promise.all([
    collect({previousSnapshot: prior}).then(snapshot => writeFile(english, JSON.stringify(snapshot))),
    embedSwahiliHeadlines(join(candidate, 'sw/index.html'), fetchText),
    embedAtomstrHeadlines(candidate, sources => readAtomstrSources({sources, previous: {}})),
  ]);
  await overlayFeed(previous, candidate, undefined, true);
  await finalizePublicFeeds(previous);
  await publishHeadlineThumbnails(previous, thumbnailCache, {timeBudgetMs: 120_000});
  return previous;
}

async function publishRelease(site: string, thumbnailCache: string) {
  const {NEWS_FEED_UPLOAD_URL: endpoint, NEWS_FEED_UPLOAD_TOKEN: token} = process.env;
  if (!endpoint || !/^https:\/\/[a-z0-9-]+(?:\.[a-z0-9-]+)*\.workers\.dev$/.test(endpoint) || !token || !/^[a-f0-9]{64}$/.test(token))
    throw new Error('Workers KV publisher URL or credential is missing');
  async function upload(key: string, bytes: Uint8Array<ArrayBuffer>) {
    const result = await fetch(`${endpoint}/${key}`, {
      method: 'PUT', redirect: 'error', signal: AbortSignal.timeout(20_000), body: bytes,
      headers: {authorization: `Bearer ${token}`, 'content-type': 'application/octet-stream'},
    });
    if (result.status !== 204) {
      await result.body?.cancel();
      throw new Error(`Workers KV rejected ${key} (HTTP ${result.status})`);
    }
  }

  const feeds = await Promise.all(PUBLIC_FEEDS.map(async path => ({path,
    data: JSON.parse(await readFile(join(site, path), 'utf8')) as Snapshot,
  })));
  const options = feeds.map(({data}) => Object.values(data.thumbnails ?? {}).flatMap(thumb =>
    thumb && isHeadlineThumbnail(thumb.file) ? [thumb.file] : []));
  // 48 refreshes/day × (11 feeds + at most 6 images) = 816 writes.
  const images = new Set<string>();
  for (let rank = 0; rank < Math.max(...options.map(files => files.length)) && images.size < 6; rank++) {
    for (const files of options) {
      const image = files[rank];
      if (image) images.add(image);
      if (images.size === 6) break;
    }
  }
  await publishThumbnails(thumbnailCache, endpoint, images, async image => {
    await upload(image, new Uint8Array(await readFile(join(site, image))));
  });
  for (const {path, data} of feeds) {
    if (data.thumbnails) data.thumbnails = Object.fromEntries(Object.entries(data.thumbnails)
      .filter(([, thumb]) => !thumb || images.has(thumb.file)));
    await upload(path, new TextEncoder().encode(JSON.stringify(data)));
  }
  console.log(`Published ${feeds.length} editions with ${images.size} available thumbnails to Workers KV`);
}

const output = process.argv[2];
const work = output ?? await mkdtemp(join(tmpdir(), 'stringer-public-feed-'));
const thumbnailCache = process.env.THUMBNAIL_CACHE ?? join(work, 'thumbnail-cache');
try {
  const site = await collectFeeds(work, thumbnailCache);
  if (output) console.log(`Collected ${PUBLIC_FEEDS.length} editions in ${site}`);
  else await publishRelease(site, thumbnailCache);
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Public feed collection failed');
  process.exitCode = 1;
} finally {
  if (!output) await rm(work, {recursive: true, force: true});
}
