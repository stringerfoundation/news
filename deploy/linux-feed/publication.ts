import { readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { EDITIONS } from '../../reader-locales.ts';
import { validateSnapshot } from '../../news-model.ts';
import { validateEditionFeed, type EditionFeed } from '../../published-feed.ts';
import type { Snapshot } from '../../relay/types.ts';

const thumbnailRefreshMs = 24 * 60 * 60 * 1000;
const englishVerificationIntervalMs = 90 * 60 * 1000;
const localizedIntervalMs = 6 * 60 * 60 * 1000;

export function localizedCycle(now: number): number {
  return Math.floor(now / localizedIntervalMs);
}

function editionContent({generatedAt: _generatedAt, sources, ...content}: EditionFeed) {
  return {...content, sources: Object.fromEntries(Object.entries(sources).map(([id, source]) => {
    // The daily Stringer collection uses its published attempt time to decide when to run.
    if (id === 'stringer') return [id, source];
    const {attemptedAt: _attemptedAt, lastSuccessAt, ...rest} = source;
    return [id, {...rest, hasSucceeded: lastSuccessAt !== null}];
  }))};
}

export function shouldPublishEdition(next: EditionFeed, live: EditionFeed | undefined, english: boolean) {
  if (!live || !isDeepStrictEqual(editionContent(next), editionContent(live))) return true;
  // Periodically publish real verification timestamps so quiet feeds do not age out.
  const interval = english ? englishVerificationIntervalMs : localizedIntervalMs / 2;
  return Date.parse(next.generatedAt) - Date.parse(live.generatedAt) >= interval;
}

export async function publishThumbnails(
  cache: string, endpoint: string, images: Iterable<string>, upload: (image: string) => Promise<void>,
) {
  const file = join(cache, 'kv-thumbnail-uploads.json');
  let previous: Map<string, number> = new Map();
  try {
    const saved = JSON.parse(await readFile(file, 'utf8'));
    if (saved?.endpoint === endpoint && Array.isArray(saved.uploads)) previous = new Map(saved.uploads);
  } catch {
    // Missing or damaged local state can be rebuilt by uploading the selected images.
  }
  const now = Date.now();
  const uploads = new Map([...previous].filter(([, uploaded]) =>
    typeof uploaded === 'number' && uploaded <= now && now - uploaded < thumbnailRefreshMs));
  for (const image of images) {
    if (uploads.has(image)) continue;
    await upload(image);
    uploads.set(image, Date.now());
  }
  const pending = file + '.tmp';
  await writeFile(pending, JSON.stringify({endpoint, uploads: [...uploads]}));
  await rename(pending, file);
}

export function directSnapshot(snapshot: Snapshot): Snapshot {
  const {imageCandidates: _candidates, illustrations: _approvals, ...direct} = snapshot;
  for (const source of Object.values(direct.sources)) {
    delete source.pending;
    delete source.unavailable;
    source.stories = source.stories.map(({noteId: _note, clusterId: _group, ...story}) => story);
  }
  if (direct.thumbnails) direct.thumbnails = Object.fromEntries(
    Object.entries(direct.thumbnails).filter(([, thumbnail]) => !thumbnail || thumbnail.suggested),
  );
  return direct;
}

export async function finalizePublicFeeds(site: string, editions: readonly typeof EDITIONS[number][] = EDITIONS) {
  const englishPath = join(site, 'data/news.json');
  const english = directSnapshot(validateSnapshot(JSON.parse(await readFile(englishPath, 'utf8'))));
  for (const {path, locale} of editions) {
    const relative = path ? `${path}/headlines.json` : 'data/news.json';
    const file = join(site, relative);
    const data = path ? JSON.parse(await readFile(file, 'utf8')) : english;
    const validated = validateEditionFeed(data, locale);
    const newest = Object.entries(validated.sources)
      .filter(([id, source]) => id !== 'stringer' && source.stories.length && source.lastSuccessAt)
      .map(([, source]) => source.lastSuccessAt!).sort().at(-1);
    if (!newest) throw new Error(`No verified headlines for ${relative}`);
    // The full English snapshot already records the collection time.
    if (path) data.generatedAt = newest;
    await writeFile(file, JSON.stringify(data));
  }
}
