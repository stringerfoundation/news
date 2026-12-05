import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { EDITIONS } from '../../reader-locales.ts';
import { validateSnapshot } from '../../news-model.ts';
import { validateEditionFeed } from '../../published-feed.ts';
import type { Snapshot } from '../../relay/types.ts';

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

export async function finalizePublicFeeds(site: string) {
  const englishPath = join(site, 'data/news.json');
  const english = directSnapshot(validateSnapshot(JSON.parse(await readFile(englishPath, 'utf8'))));
  for (const {path, locale} of EDITIONS) {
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
