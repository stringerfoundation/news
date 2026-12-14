import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import type { Snapshot } from '../../relay/types.ts';
import { validateSnapshot } from '../../news-model.ts';
import { PUBLIC_FEEDS, isHeadlineThumbnail } from '../../public-assets.ts';
import { readAtomstrSources } from '../../relay/atomstr-reader.ts';
import { EDITIONS } from '../../reader-locales.ts';
import { collect, fetchText } from '../../scripts/collect.ts';
import { embedAtomstrHeadlines } from '../../scripts/collect-atomstr.ts';
import { embedSwahiliHeadlines } from '../../scripts/collect-swahili.ts';
import { directSnapshot, finalizePublicFeeds, localizedCycle, publishThumbnails, readPublicThumbnail, shouldPublishEdition } from './publication.ts';
import { publishHeadlineThumbnails } from '../../scripts/headline-thumbnails.ts';
import { overlayFeed } from '../../scripts/overlay-feed.ts';
import { publicFetch } from '../../scripts/public-fetch.ts';

const publicFeedRoot = 'https://stringerjournalism.org/news-assets/';

async function collectFeeds(work: string, thumbnailCache: string, localized: boolean) {
  const editions = localized ? EDITIONS : [EDITIONS[0]];
  const paths = localized ? PUBLIC_FEEDS : ['data/news.json'];
  const live = new Map<string, Snapshot>();
  const previous = join(work, 'previous');
  const candidate = join(work, 'candidate');
  for (const site of [previous, candidate]) {
    await mkdir(site, {recursive: true});
    await writeFile(join(site, 'index.html'), '<html><body></body></html>');
  }
  await Promise.all(paths.map(async path => {
    let fromKV = false;
    const body = await fetchText(publicFeedRoot + path, {
      allowedHosts: ['stringerjournalism.org'],
      fetchImpl: async (request, init) => {
        const response = await publicFetch(request, init);
        fromKV = response.headers.get('x-news-feed-origin') === 'kv';
        return response;
      },
    });
    const data: Snapshot = JSON.parse(body);
    if (fromKV) live.set(path, data);
    const {thumbnails: _thumbnails, ...headlines} = data;
    for (const site of [previous, candidate]) {
      const file = join(site, path);
      await mkdir(dirname(file), {recursive: true});
      // Re-render credited thumbnails for the current staging directory.
      await writeFile(file, JSON.stringify(headlines));
      if (path !== 'data/news.json') await writeFile(join(dirname(file), 'index.html'), '<html><body></body></html>');
    }
  }));
  const english = join(candidate, 'data/news.json');
  const prior = directSnapshot(validateSnapshot(JSON.parse(await readFile(english, 'utf8'))));
  await Promise.all([
    collect({previousSnapshot: prior}).then(snapshot => writeFile(english, JSON.stringify(snapshot))),
    localized ? embedSwahiliHeadlines(join(candidate, 'sw/index.html'), fetchText) : undefined,
    embedAtomstrHeadlines(candidate, sources => readAtomstrSources({sources, previous: {}}), editions),
  ]);
  await overlayFeed(previous, candidate, editions, true);
  await finalizePublicFeeds(previous, editions);
  await publishHeadlineThumbnails(previous, thumbnailCache, {timeBudgetMs: 120_000, keepUnusedCache: !localized});
  return {site: previous, paths, live};
}

async function publishRelease({site, paths, live}: Awaited<ReturnType<typeof collectFeeds>>, thumbnailCache: string) {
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

  const feeds = await Promise.all(paths.map(async path => ({path,
    data: JSON.parse(await readFile(join(site, path), 'utf8')) as Snapshot,
  })));
  const options = feeds.map(({data}) => Object.values(data.thumbnails ?? {}).flatMap(thumb =>
    thumb && isHeadlineThumbnail(thumb.file) ? [thumb.file] : []));
  const images = new Set<string>();
  for (let rank = 0; rank < Math.max(...options.map(files => files.length)) && images.size < 6; rank++) {
    for (const files of options) {
      const image = files[rank];
      if (image) images.add(image);
      if (images.size === 6) break;
    }
  }
  await publishThumbnails(thumbnailCache, endpoint, images, async image => {
    await upload(image, await readPublicThumbnail(site, image));
  });
  let published = 0;
  for (const {path, data} of feeds) {
    if (data.thumbnails) data.thumbnails = Object.fromEntries(Object.entries(data.thumbnails)
      .filter(([, thumb]) => !thumb || images.has(thumb.file)));
    if (!shouldPublishEdition(data, live.get(path), path === 'data/news.json')) continue;
    await upload(path, new TextEncoder().encode(JSON.stringify(data)));
    published++;
  }
  console.log(`Published ${published}/${feeds.length} checked editions with ${images.size} available thumbnails to Workers KV`);
}

const output = process.argv[2];
const work = output ?? await mkdtemp(join(tmpdir(), 'stringer-public-feed-'));
const thumbnailCache = process.env.THUMBNAIL_CACHE ?? join(work, 'thumbnail-cache');
const marker = join(thumbnailCache, 'localized-cycle');
const cycle = String(localizedCycle(Date.now()));
try {
  const localized = !!output || cycle !== await readFile(marker, 'utf8').catch(() => '');
  const release = await collectFeeds(work, thumbnailCache, localized);
  if (output) console.log(`Collected ${release.paths.length} editions in ${release.site}`);
  else {
    await publishRelease(release, thumbnailCache);
    if (localized) await writeFile(marker, cycle);
  }
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Public feed collection failed');
  process.exitCode = 1;
} finally {
  if (!output) await rm(work, {recursive: true, force: true});
}
