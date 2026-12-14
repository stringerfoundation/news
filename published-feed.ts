import { rssPublishersForLocale } from './sources/es-rss.ts';
import { sourcesForLocale } from './edition-sources.ts';
import { applyContentPermissions, safeUrl, validateSnapshot } from './news-model.ts';
import type { Locale } from './reader-locales.ts';
import type { Snapshot } from './relay/types.ts';
import { collectedSwahiliPublishers } from './swahili-publishers.ts';

export type EditionFeed = Pick<Snapshot, 'sources' | 'generatedAt' | 'thumbnails'>;

export function validateEditionFeed(input: unknown, locale: Locale): EditionFeed {
  if (locale === 'en-US') return applyContentPermissions(validateSnapshot(input));
  const feed = input as EditionFeed;
  if (!feed || typeof feed.generatedAt !== 'string' || !Number.isFinite(Date.parse(feed.generatedAt)) ||
      !feed.sources || typeof feed.sources !== 'object' || Array.isArray(feed.sources))
    throw new Error('Invalid edition collection');
  const allowed = new Set(locale === 'sw' ? ['dw', ...collectedSwahiliPublishers.map(s => s.id)] : [...sourcesForLocale(locale), ...rssPublishersForLocale(locale)].map(s => s.id));
  for (const [id, entry] of Object.entries(feed.sources)) {
    if (!allowed.has(id) || !entry || !['success', 'failure', 'paused'].includes(entry.status) ||
        !Number.isFinite(Date.parse(entry.attemptedAt)) || !Array.isArray(entry.stories) ||
        (entry.lastSuccessAt !== null && !Number.isFinite(Date.parse(entry.lastSuccessAt))) ||
        (entry.status === 'success' && !entry.lastSuccessAt) || (entry.stories.length && !entry.lastSuccessAt))
      throw new Error('Invalid edition source');
    for (const story of entry.stories) {
      if (!story || typeof story.title !== 'string' || !story.title.trim() || !safeUrl(story.url) ||
          story.summary !== '' || story.image != null ||
          (story.publishedAt !== null && !Number.isFinite(Date.parse(story.publishedAt))))
        throw new Error('Invalid publisher headline');
    }
  }
  return feed;
}
