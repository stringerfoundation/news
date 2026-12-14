import { foundationPath, foundationLanguages } from '../foundation/routes.ts';
import { rssPublishersForLocale } from '../sources/es-rss.ts';
import { load } from 'cheerio';
import { translator, localeForLanguage } from '../reader-locales.ts';
import { sourcesForLocale } from '../edition-sources.ts';
import { collectedSwahiliPublishers } from '../swahili-publishers.ts';

export function localizedReaderHtml(html: string, locale: string) {
  const $ = load(html, { scriptingEnabled: false });
  locale = localeForLanguage(locale);
  if (locale === 'en-US') return html;
  const t = translator(locale);
  const portuguese = locale.startsWith('pt-');
  const sources = [...sourcesForLocale(locale), ...rssPublishersForLocale(locale)];
  const sourceCount = locale === 'sw' ? 1 + collectedSwahiliPublishers.length : sources.length;
  if (sourceCount && !$('#source-picker').length) $('#feed-status-dialog .reader-dialog-body').prepend("        <details id=\"source-picker\" class=\"source-picker\">\n          <summary>Sources <span id=\"source-count\" aria-live=\"polite\">5 of 5 enabled</span></summary>\n          <fieldset><legend>Choose news sources</legend><input id=\"source-search\" type=\"search\" aria-label=\"Search sources\" placeholder=\"Search sources\" hidden /><div id=\"source-options\" class=\"source-options\"></div><p id=\"no-matching-sources\" hidden>No matching sources.</p></fieldset>\n          <button type=\"button\" id=\"enable-all-sources\">Enable all</button>\n          <p class=\"source-help\">Your choices are saved in this browser.</p>\n        </details>\n");
  $('html').attr('lang', locale).attr('dir', locale === 'ar' ? 'rtl' : 'ltr');
  $('title').text(`${t('Stringer World News')} | The Stringer Foundation`);
  $('meta[name="description"]').attr('content', portuguese ? 'Manchetes de fontes em língua portuguesa e reportagens selecionadas pela The Stringer Foundation.' : t('Headlines from publishers in this language.'));
  // Translate static UI text, never reporting, identifiers, licenses or URLs.
  $('body *').contents().each((_, node) => {
    if (node.type !== 'text' || $(node).closest('.edition-switcher').length) return;
    const original = node.data.trim();
    if (original) node.data = node.data.replace(original, t(original));
  });
  $('*').each((_, node) => {
    for (const attr of ['aria-label', 'title', 'alt', 'placeholder']) {
      const value = $(node).attr(attr);
      if (value) $(node).attr(attr, t(value));
    }
  });
  for (const attr of ['src', 'href']) {
    $(`[${attr}]`).each((_, node) => {
      const value = $(node).attr(attr);
      if (value?.startsWith('./')) $(node).attr(attr, `.${value}`);
    });
  }
  if (Object.hasOwn(foundationLanguages, locale)) {
    $('a[href^="https://stringerjournalism.org/"]').each((_, node) => {
      const url = new URL($(node).attr('href')!);
      if (foundationPath.test(url.pathname)) {
        url.searchParams.set('lang', locale);
        $(node).attr('href', url.href);
      }
    });
  }
  $('.edition-switcher a').removeAttr('aria-current');
  $(`.edition-switcher a[hreflang="${locale}"]`).attr('aria-current', 'page');
  $('#source-count').text(t('{enabled} of {total} enabled', {enabled: sourceCount, total: sourceCount}));
  if (sources.length) $('.footer-utilities').after($('<p class="source-provenance"></p>').append(
    $('<a href="https://atomstr.data.haus/" target="_blank" rel="noopener noreferrer"></a>').text(t('Atomstr mirrors; these are not official publisher Nostr accounts.')),
  ));
  return $.html();
}
