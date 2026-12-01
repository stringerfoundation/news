import { load } from 'cheerio';
import { readFile, writeFile } from 'node:fs/promises';
import { foundationResponse } from '../foundation/pages.ts';
import { foundationLanguages, foundationPath } from '../foundation/routes.ts';
import { EDITIONS } from '../reader-locales.ts';
import { readResponseText } from '../response.ts';

const origin = 'https://stringerjournalism.org';
const pages = ['mission', 'about', 'awards', 'contact', 'get-involved'];
const editions = EDITIONS.filter(({locale}) => Object.hasOwn(foundationLanguages, locale === 'en-US' ? 'en' : locale));
const contentTags = new Set('a article b blockquote br caption code dd div dl dt em figcaption figure h1 h2 h3 h4 h5 h6 hr i img li ol p section small span strong sub sup table tbody td th thead tr u ul'.split(' '));
const fields = new Set(['alt', 'height', 'id', 'width']);
const showPage = `
(() => {
  const page = new URL(location.href).searchParams.get('foundation');
  const template = document.getElementById('foundation-' + page);
  if (!(template instanceof HTMLTemplateElement)) return;
  document.getElementById('main').hidden = true;
  document.querySelector('.skip-link').href = '#foundation-content';
  document.querySelector('.brand').href = './';
  const content = template.content.cloneNode(true);
  document.title = content.querySelector('h1').textContent + ' | The Stringer Foundation';
  document.querySelector('#main').after(content);
  for (const link of document.querySelectorAll('.edition-switcher a[data-foundation-edition]')) {
    const url = new URL(link.href);
    url.searchParams.set('foundation', page);
    url.hash = location.hash;
    link.href = url.href;
  }
  if (location.hash) requestAnimationFrame(() => {
    try { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); }
    catch (error) { if (!(error instanceof URIError)) throw error; }
  });
})();
`;

function webUrl(value: string, base: string) {
  try {
    const url = new URL(value, base);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url;
  } catch {
    // Invalid upstream links are omitted.
  }
}

function pageLink(url: URL) {
  const route = url.pathname.split('/')[1]!;
  url.searchParams.delete('lang');
  url.searchParams.set('foundation', route);
  return url.search + url.hash;
}

export async function embedFoundationPreviews(directory: string, fetchPage: typeof fetch = fetch) {
  const upstream = await Promise.all(pages.map(async page => {
    const url = `${origin}/${page}`;
    const response = await fetchPage(url, {redirect: 'error', signal: AbortSignal.timeout(20_000)});
    if (!response.ok || !response.headers.get('content-type')?.includes('text/html')) throw new Error(`Foundation preview source unavailable: ${url}`);
    return {page, url, html: await readResponseText(response)};
  }));

  for (const {path, locale} of editions) {
    const file = `${directory}/${path ? path + '/' : ''}index.html`;
    const $ = load(await readFile(file, 'utf8'));
    const readerLinks = new Map<string, string>();
    $(`a[href^="${origin}/"]`).each((_, node) => {
      const url = new URL($(node).attr('href')!);
      if (!foundationPath.test(url.pathname)) return;
      const page = url.pathname.split('/')[1]!;
      if (!url.hash && !readerLinks.has(page)) readerLinks.set(page, $(node).text().trim());
      $(node).attr('href', pageLink(url));
    });

    for (const {page, url, html} of upstream) {
      const request = new Request(`${url}?lang=${locale === 'en-US' ? 'en' : locale}`);
      const localized = await foundationResponse(request, new Response(html, {headers: {'content-type': 'text/html'}}), '');
      const source = load(await localized.text());
      const main = source('main').first();
      if (!main.length) throw new Error(`Missing foundation page content: ${url}`);

      // Publish static content. Interactive forms stay on their original site.
      main.find('script, style, template, iframe, svg, math, object, embed, noscript').remove();
      main.find('form').each((_, form) => {
        source(form).replaceWith(source('<p></p>').append(source('<a></a>').attr('href', url + '?lang=' + (locale === 'en-US' ? 'en' : locale)).attr('data-live-form', '').text('stringerjournalism.org')));
      });
      main.find('*').each((_, node) => {
        const element = source(node);
        if (!contentTags.has(node.name)) {
          element.replaceWith(element.contents());
          return;
        }
        const {href, src, 'data-live-form': liveForm} = node.attribs;
        for (const attr of Object.keys(node.attribs)) if (!fields.has(attr)) element.removeAttr(attr);
        if (node.name === 'a' && href) {
          const destination = webUrl(href, url);
          if (!destination) return;
          if (href.startsWith('#')) element.attr('href', `?foundation=${page}${destination.hash}`);
          else if (destination.origin === origin && foundationPath.test(destination.pathname) && liveForm === undefined)
            element.attr('href', pageLink(destination));
          else element.attr('href', destination.href);
        }
        if (node.name === 'img' && src) {
          const image = webUrl(src, url);
          if (image?.protocol === 'https:') element.attr({src: image.href, loading: 'lazy'});
        }
      });
      const article = $('<main id="foundation-content" class="foundation-preview"></main>');
      article.append($('<h1></h1>').text(readerLinks.get(page) ?? page));
      article.append(main.html()!);
      $(`<template id="foundation-${page}">${$.html(article)}</template>`).appendTo('body');
    }
    $('.edition-switcher a').each((_, node) => {
      const language = $(node).attr('hreflang');
      if (editions.some(edition => (edition.locale === 'en-US' ? 'en' : edition.locale) === language))
        $(node).attr('data-foundation-edition', '');
    });
    $('head').append('<style>#main[hidden]{display:none}.foundation-preview{max-width:70ch;margin:2rem auto;padding:0 1rem;line-height:1.55}.foundation-preview img{max-width:100%;height:auto}.foundation-preview a{text-decoration:underline}</style>');
    $('body').append(`<script>${showPage}</script>`);
    await writeFile(file, $.html());
  }
}
