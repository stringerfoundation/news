import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { promisify } from 'node:util';
import { validateSnapshot } from '../../news-model.ts';
import { PUBLIC_FEEDS, isHeadlineThumbnail } from '../../public-assets.ts';
import { readAtomstrSources } from '../../relay/atomstr-reader.ts';
import { collect, fetchText } from '../../scripts/collect.ts';
import { embedAtomstrHeadlines } from '../../scripts/collect-atomstr.ts';
import { embedSwahiliHeadlines } from '../../scripts/collect-swahili.ts';
import { directSnapshot, finalizePublicFeeds } from './publication.ts';
import { publishHeadlineThumbnails } from '../../scripts/headline-thumbnails.ts';
import { overlayFeed } from '../../scripts/overlay-feed.ts';

const publicFeedRoot = 'https://stringerjournalism.org/news-assets/';
const run = promisify(execFile);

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

async function publishRelease(site: string) {
  const {R2_BUCKET: bucket, R2_ENDPOINT: endpoint} = process.env;
  if (!bucket || !/^[a-z0-9][a-z0-9-]*$/.test(bucket) || !endpoint ||
      !/^https:\/\/[a-f0-9]{32}\.r2\.cloudflarestorage\.com$/.test(endpoint) ||
      !process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) throw new Error('R2 credentials or bucket configuration are missing');
  const pointer = join(site, 'feed-pointer.json');
  let slot = 0;
  try {
    await run('aws', ['s3api', 'get-object', '--bucket', bucket, '--key', 'feeds/current.json',
      '--endpoint-url', endpoint, '--region', 'auto', pointer], {timeout: 30_000});
    const {release} = JSON.parse(await readFile(pointer, 'utf8'));
    if (typeof release !== 'string' || !/^slot-[0-3]$/.test(release)) throw new Error('Invalid R2 release pointer');
    slot = (Number(release.slice(-1)) + 1) % 4;
  } catch (error) {
    if (!(error instanceof Error && 'stderr' in error && String(error.stderr).includes('(NoSuchKey)'))) throw error;
  }
  const release = `slot-${slot}`;
  async function upload(path: string, key: string, type: string) {
    await run('aws', ['s3', 'cp', path, `s3://${bucket}/${key}`, '--endpoint-url', endpoint!,
      '--region', 'auto', '--content-type', type, '--only-show-errors'], {timeout: 30_000});
  }
  const thumbnailDirectory = join(site, 'assets/headline-thumbnails');
  for (const filename of await readdir(thumbnailDirectory)) {
    const asset = `assets/headline-thumbnails/${filename}`;
    if (!isHeadlineThumbnail(asset)) throw new Error('Unexpected public thumbnail filename');
    await upload(join(site, asset), asset, 'image/webp');
  }
  await Promise.all(PUBLIC_FEEDS.map(path => upload(join(site, path), `feeds/releases/${release}/${path}`, 'application/json')));
  await writeFile(pointer, JSON.stringify({release}));
  await upload(pointer, 'feeds/current.json', 'application/json');
  console.log(`Published ${PUBLIC_FEEDS.length} editions to R2 (${release})`);
}

const output = process.argv[2];
const work = output ?? await mkdtemp(join(tmpdir(), 'stringer-public-feed-'));
try {
  const site = await collectFeeds(work, process.env.THUMBNAIL_CACHE ?? join(work, 'thumbnail-cache'));
  if (output) console.log(`Collected ${PUBLIC_FEEDS.length} editions in ${site}`);
  else await publishRelease(site);
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Public feed collection failed');
  process.exitCode = 1;
} finally {
  if (!output) await rm(work, {recursive: true, force: true});
}
