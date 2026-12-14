import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { load } from 'cheerio';
import arabic from '../locales/ar.ts';
import german from '../locales/de.ts';
import spanish from '../locales/es.ts';
import french from '../locales/fr.ts';
import dutch from '../locales/nl.ts';
import russian from '../locales/ru.ts';
import chinese from '../locales/zh.ts';
import swahili from '../locales/sw.ts';
import { sourcesForLocale } from '../edition-sources.ts';
import { EDITIONS, localeForLanguage } from '../reader-locales.ts';
import { localizedReaderHtml } from '../scripts/reader-html.ts';

const newEditions: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  ar: arabic, de: german, es: spanish, fr: french, nl: dutch, ru: russian, zh: chinese, sw: swahili,
};

function placeholders(value: string): string[] {
  return [...value.matchAll(/\{([a-zA-Z]+)\}/g)].map(match => match[1]!).sort();
}

test('all new edition dictionaries cover the French key set and preserve every placeholder', () => {
  const referenceKeys = Object.keys(french).sort();
  assert.ok(referenceKeys.length > 0);
  for (const key of referenceKeys)
    assert.deepEqual(placeholders(french[key]!), placeholders(key), `French placeholders for source key ${key}`);
  for (const [locale, dictionary] of Object.entries(newEditions)) {
    for (const key of new Set([...referenceKeys, ...Object.keys(dictionary)])) {
      assert.ok(dictionary[key]?.trim(), `${locale} has a translation for ${key}`);
      assert.deepEqual(placeholders(dictionary[key]!), placeholders(key), `${locale} placeholders for source key ${key}`);
    }
  }
});

test('UN language editions translate the full reader template, including the no-script fallback', () => {
  const template = readFileSync('index.html', 'utf8');
  const source = load(template, { scriptingEnabled: false });
  // Language names are autonyms, and brand names are shared across editions.
  const messages = new Set<string>();
  source('body *').each((_, node) => {
    const el = source(node);
    if (el.closest('.edition-switcher a').length) return;
    for (const text of el.contents().toArray()) {
      if (text.type === 'text' && /[A-Za-z]/.test(text.data)) messages.add(text.data.trim());
    }
    for (const attr of ['aria-label', 'title', 'alt']) {
      const value = el.attr(attr);
      if (value && !['The Stringer Foundation', 'Nostr · Primal'].includes(value)) messages.add(value);
    }
  });
  for (const [locale, dictionary] of Object.entries({ ar: arabic, es: spanish, fr: french, ru: russian, zh: chinese })) {
    for (const message of messages) assert.ok(dictionary[message], `${locale}: ${message}`);
    const page = load(localizedReaderHtml(template, locale), { scriptingEnabled: false });
    assert.equal(page('noscript a').text(), dictionary['read Courageous Stories on Stringer’s website']);
    assert.equal(page('.footer-wordmark img').attr('alt'), dictionary['The Stringer Foundation home']);
    assert.equal(page('#source-search').attr('placeholder'), dictionary['Search sources']);
  }
});

test('edition registry and language mapping cover every locale and common region variants', () => {
  const expected = [
    ['', 'en-US', 'ltr'], ['br', 'pt-BR', 'ltr'], ['pt', 'pt-PT', 'ltr'],
    ['fr', 'fr', 'ltr'], ['es', 'es', 'ltr'], ['ar', 'ar', 'rtl'],
    ['zh', 'zh', 'ltr'], ['ru', 'ru', 'ltr'], ['nl', 'nl', 'ltr'], ['de', 'de', 'ltr'], ['sw', 'sw', 'ltr'],
  ];
  assert.deepEqual(EDITIONS.map(edition => [edition.path, edition.locale, edition.direction]), expected);
  assert.ok(EDITIONS.every(edition => edition.label.trim().length > 0));

  for (const [input, locale] of [
    ['en-GB', 'en-US'], ['pt', 'pt-PT'], ['pt-BR', 'pt-BR'], ['pt-PT', 'pt-PT'],
    ['fr-FR', 'fr'], ['fr-CA', 'fr'], ['es-MX', 'es'], ['ar-EG', 'ar'],
    ['zh-TW', 'zh'], ['ru-RU', 'ru'], ['nl-BE', 'nl'], ['de-AT', 'de'], ['sw-KE', 'sw'], ['sw-TZ', 'sw'], ['xx-ZZ', 'en-US'],
  ]) assert.equal(localeForLanguage(input!), locale, input!);
});

test('edition HTML has language metadata, relative shared assets, edition links, and a picker for each localized edition', () => {
  const source = readFileSync('index.html', 'utf8');
  for (const edition of EDITIONS) {
    const html = edition.path ? localizedReaderHtml(source, edition.locale) : source;
    const $ = load(html);
    const hreflang = edition.locale === 'en-US' ? 'en' : edition.locale;
    assert.equal($('html').attr('lang'), hreflang, `${edition.locale} lang`);
    assert.equal($('html').attr('dir'), edition.direction, `${edition.locale} direction`);
    assert.equal($('script[type="module"]').attr('src'), edition.path ? '../app.js' : './app.js');
    assert.equal($('link[href*="style.css"]').attr('href')?.startsWith(edition.path ? '../style.css' : './style.css'), true);

    const intro = $('.intro-summary');
    const support = new URL(intro.find('a').attr('href')!);
    assert.equal(support.origin + support.pathname, 'https://stringerjournalism.org/get-involved');
    assert.equal(support.searchParams.get('lang'), ['ar', 'es', 'fr', 'ru', 'zh'].includes(edition.locale) ? edition.locale : null);
    assert.equal(intro.text().includes('A reporter is killed'), edition.locale === 'en-US');
    assert.equal(intro.find('a').text() === 'Get involved and support them.', edition.locale === 'en-US');
    const nav = $('.edition-switcher');
    assert.ok(nav.length, `${edition.locale} edition switcher`);
    assert.equal(nav.find('[aria-current="page"]').attr('hreflang'), edition.locale === 'pt-BR' ? undefined : hreflang);
    assert.equal(nav.find('a[hreflang^="pt"]').length, 1);
    for (const target of EDITIONS) {
      if (target.locale === 'pt-BR') continue;
      const targetHreflang = target.locale === 'en-US' ? 'en' : target.locale;
      const link = nav.find(`a[hreflang="${targetHreflang}"]`);
      assert.equal(link.text(), target.locale === 'pt-PT' ? 'Português' : target.label);
      const expectedHref = edition.path
        ? target.path ? `../${target.path}/` : '../'
        : target.path ? `./${target.path}/` : './';
      assert.equal(link.attr('href'), expectedHref, `${edition.locale} link to ${target.locale}`);
    }
    assert.equal(Boolean($('#source-picker').length), edition.locale === 'sw' || sourcesForLocale(edition.locale).length > 0);
  }
});
