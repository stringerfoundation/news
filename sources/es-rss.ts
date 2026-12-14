// These publishers supply Spanish headlines directly, without Atomstr.
export const spanishRssPublishers = [
  {id: 'es-bbc', name: 'BBC Mundo', homepage: 'https://www.bbc.com/mundo/', url: 'https://feeds.bbci.co.uk/mundo/rss.xml'},
  {id: 'es-dw', name: 'DW Español', homepage: 'https://www.dw.com/es/', url: 'https://rss.dw.com/rdf/rss-sp-all'},
  {id: 'es-rfi', name: 'RFI Español', homepage: 'https://www.rfi.fr/es/', url: 'https://www.rfi.fr/es/rss'},
] as const;

export const SPANISH_CONTENT_PERMISSIONS = Object.freeze(Object.fromEntries(
  spanishRssPublishers.map(source => [source.id, Object.freeze({text: true, summaries: false, images: false})]),
));

export function rssPublishersForLocale(locale: string) {
  return locale === 'es' ? spanishRssPublishers : [];
}
