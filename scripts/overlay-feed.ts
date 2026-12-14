// Reconcile a private staging directory before its atomic Pages deployment.
import { createHash } from 'node:crypto';
import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isHeadlineThumbnail } from '../public-assets.ts';
import { validateEditionFeed, type EditionFeed } from '../published-feed.ts';
import { EDITIONS } from '../reader-locales.ts';
import { readIllustration } from '../relay/illustration.ts';
import { MAX_RESPONSE_BYTES } from '../response.ts';

type Edition = typeof EDITIONS[number];

async function loadEdition(site: string, edition: Edition, path: string) {
  const bytes = await readFile(join(site, path));
  if (bytes.length > MAX_RESPONSE_BYTES) throw new Error('Feed exceeds reader response limit');
  const feed = validateEditionFeed(JSON.parse(bytes.toString()), edition.locale);
  if (Date.parse(feed.generatedAt) > Date.now() + 60_000) throw new Error('Future edition timestamp');
  const verified = Object.entries(feed.sources).some(([id, s]) => id !== 'stringer' && s.status === 'success' && s.stories.length);
  const assets = new Map<string, Buffer>();
  for (const thumbnail of Object.values(feed.thumbnails ?? {})) {
    if (thumbnail === null) continue;
    if (!isHeadlineThumbnail(thumbnail.file) || typeof thumbnail.suggested !== 'boolean') throw new Error('Invalid thumbnail');
    readIllustration({...thumbnail.image});
    if (assets.has(thumbnail.file)) continue;
    const data = await readFile(join(site, thumbnail.file));
    if (!thumbnail.file.endsWith('/' + createHash('sha256').update(data).digest('hex') + '.webp')) throw new Error('Thumbnail checksum mismatch');
    assets.set(thumbnail.file, data);
  }
  return {feed, assets, verified};
}

async function updateEmbedded(site: string, edition: Edition, feed: EditionFeed) {
  if (!edition.path) return;
  const file = join(site, edition.path, 'index.html');
  const html = await readFile(file, 'utf8');
  const swahili = edition.locale === 'sw';
  const id = swahili ? 'swahili-headlines' : 'atomstr-headlines';
  const data = Object.fromEntries(Object.entries(feed.sources).filter(([, s]) => s.stories.length && s.lastSuccessAt)
    .map(([source, s]) => [source, swahili ? s : {lastSuccessAt: s.lastSuccessAt, stories: s.stories.slice(0, 8)}]));
  const script = new RegExp('(<script id="' + id + '" type="application/json">)[^<]*(</script>)');
  await writeFile(file, html.replace(script, (_, open, close) => open + JSON.stringify(data).replaceAll('<', '\\u003c') + close));
}

export async function overlayFeed(base: string, candidate: string, editions: readonly Edition[] = EDITIONS, collected = false) {
  const referenced = new Set<string>();
  for (const edition of editions) {
    const path = edition.path ? edition.path + '/headlines.json' : 'data/news.json';
    const prior = await loadEdition(base, edition, path).catch(() => null);
    const next = await loadEdition(candidate, edition, path).catch(error => {
      console.warn('Keeping previous edition', path, error.message);
      return null;
    });
    const acceptCollection = collected && next && prior && Date.parse(next.feed.generatedAt) >= Date.parse(prior.feed.generatedAt);
    if (!next || (!next.verified && !acceptCollection)) {
      if (!prior) throw new Error('No verified edition for ' + path);
      for (const name of prior.assets.keys()) referenced.add(name);
      continue;
    }
    const useCandidate = acceptCollection || !prior?.verified || Date.parse(next.feed.generatedAt) > Date.parse(prior.feed.generatedAt);
    const chosen = useCandidate ? next : prior!;
    const fallback = useCandidate ? prior : next;
    let restored = false;
    if (fallback) for (const [id, old] of Object.entries(fallback.feed.sources)) {
      const source = chosen.feed.sources[id];
      if (!old.stories.length || !old.lastSuccessAt || source?.status === 'paused' ||
          (source?.stories.length && source.lastSuccessAt && source.lastSuccessAt >= old.lastSuccessAt)) continue;
      chosen.feed.sources[id] = {...old, attemptedAt: source?.attemptedAt ?? chosen.feed.generatedAt,
        status: 'failure', error: source?.error || 'Publisher refresh unavailable'};
      restored = true;
      for (const story of old.stories) {
        const thumbnail = fallback.feed.thumbnails?.[story.url];
        if (thumbnail) {
          (chosen.feed.thumbnails ??= {})[story.url] = thumbnail;
          chosen.assets.set(thumbnail.file, fallback.assets.get(thumbnail.file)!);
        }
      }
    }
    for (const name of chosen.assets.keys()) referenced.add(name);
    if (!useCandidate && !restored) continue;
    for (const [name, bytes] of chosen.assets) {
      const target = join(base, name);
      await mkdir(dirname(target), {recursive: true});
      await writeFile(target, bytes);
    }
    await updateEmbedded(base, edition, chosen.feed);
    const target = join(base, path);
    await mkdir(dirname(target), {recursive: true});
    await writeFile(target, JSON.stringify(chosen.feed));
  }
  // Only a complete site overlay can determine reachability across every edition.
  if (editions === EDITIONS) {
    const dir = join(base, 'assets/headline-thumbnails');
    await mkdir(dir, {recursive: true});
    for (const name of await readdir(dir)) {
      const relative = 'assets/headline-thumbnails/' + name;
      if (isHeadlineThumbnail(relative) && !referenced.has(relative)) await unlink(join(base, relative));
    }
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [, , base, candidate] = process.argv;
  if (!base || !candidate) throw new Error('Usage: overlay-feed BASE_SITE CANDIDATE_SITE');
  await overlayFeed(base, candidate);
}
