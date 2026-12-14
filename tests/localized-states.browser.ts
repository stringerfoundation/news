import assert from 'node:assert/strict';
import test, { type TestContext } from 'node:test';
import type { Page } from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {readerSource} from './reader-source.ts';
import {launchBrowser} from '../scripts/browser.ts';
import {EDITION_SOURCES} from '../edition-sources.ts';
import {SOURCES} from '../news-model.ts';
import {STRINGER_MEDIA} from '../stringer-media.ts';
import {translator} from '../reader-locales.ts';
import type { Snapshot, SourceState, Story } from '../relay/types.ts';

interface LocalizedFixtureOptions {
  saved?: string;
  storageDenied?: boolean;
  failStatic?: boolean;
  relay?: boolean;
  published?: boolean;
  expired?: boolean;
  proxy?: boolean;
  omitOptions?: boolean;
  cacheThrows?: boolean;
  publishedEditionCache?: string;
  clockTime?: string;
  swahiliEmbedded?: Record<string, SourceState>;
  publishedSnapshotCache?: Snapshot;
  mirrorCache?: Record<string, SourceState>;
  fallback?: Record<string, Pick<SourceState, 'stories' | 'lastSuccessAt'>>;
  cachedCollection?: Snapshot;
}

declare global {
  interface Window {
    finishMirrors?: (entries: Record<string, SourceState>) => void;
    finishStringer?: (snapshot: Snapshot) => void;
    failStringer?: () => void;
    emitMirror?: (id: string, state: SourceState) => void;
    rejectMirrors?: () => void;
    mirrorCalls?: number;
  }
}


const at = '2026-10-19T12:00:00.000Z';
const story = (title = 'Original publisher headline'): Story => ({title, url: 'https://publisher.example/story', publishedAt: at, summary: '', image: null, atomstr: true});
const entry = (stories: Story[] = [], status: SourceState['status'] = 'success'): SourceState => ({stories, status, attemptedAt: at, lastSuccessAt: stories.length ? at : null, error: status === 'failure' ? 'Offline' : null});
const collection = (): Snapshot => ({schemaVersion: 2, generatedAt: at, sources: Object.fromEntries(SOURCES.map(source => [source.id, entry()]))});
const mirrors = `export function cachedAtomstrSources(sources) {
  if (window.cacheThrows) throw new Error('Unavailable storage');
  return Object.fromEntries(sources.map(source => [source.id, window.mirrorCache?.[source.id] || {stories:[],status:'failure',attemptedAt:${JSON.stringify(at)},lastSuccessAt:null,error:'Checking'}]));
}
export async function readAtomstrSources({sources,previous,onUpdate}) {
  window.mirrorCalls=(window.mirrorCalls||0)+1; window.previousMirrors=previous;
  window.emitMirror=onUpdate;
  return new Promise((resolve,reject)=>{
    window.finishMirrors=(entries)=>{for (const source of sources) onUpdate(source.id,entries[source.id] || previous[source.id]); resolve(entries);};
    window.rejectMirrors=()=>reject(new Error('Offline'));
  });
}`;
const relay = `export const cachedRelaySnapshot=()=>window.cachedCollection || null;
export async function readRelaySnapshot() {return new Promise((resolve,reject)=>{window.finishStringer=resolve;window.failStringer=()=>reject(new Error('Offline'));});}`;

async function setup(t: TestContext, locale: string, options: LocalizedFixtureOptions = {}) {
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await browser.newPage({viewport: {width: 375, height: 900}});
  await page.clock.install(options.clockTime ? {time: options.clockTime} : {});
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(options => {
    Object.assign(window, options);
    if (options.saved !== undefined) localStorage.setItem(`stringer-disabled-sources-${options.locale.startsWith('pt-') ? 'pt' : options.locale}-v1`, options.saved);
    if (options.publishedEditionCache !== undefined) localStorage.setItem(`stringer:published-edition:${options.locale}:v1`, options.publishedEditionCache);
    if (options.publishedSnapshotCache !== undefined) localStorage.setItem('stringer:published-snapshot:v1', JSON.stringify(options.publishedSnapshotCache));
    if (options.storageDenied) Object.defineProperty(window, 'localStorage', {get() {throw new Error('Storage unavailable');}});
  }, {...options, locale});
  let failStatic = options.failStatic;
  const assets: string[] = [];
  await page.route('https://locales.test/**', async route => {
    const path = new URL(route.request().url()).pathname.slice(1);
    const file = path.endsWith('/') ? `${path}index.html` : path;
    if (file.startsWith('assets/')) {assets.push(file); return route.abort();}
    if (file === 'atomstr-reader.js') return route.fulfill({contentType: 'text/javascript', body: mirrors});
    if (file === 'relay-reader.js') return route.fulfill({contentType: 'text/javascript', body: relay});
    if (file.endsWith('/headlines.json')) return failStatic ? route.fulfill({status: 503}) :
      route.fulfill({json: {generatedAt: options.expired ? at : new Date().toISOString(), sources: options.mirrorCache}});
    if (file === 'relay-config.js' && options.published) return route.fulfill({contentType: 'text/javascript', body: await readFile('_site/relay-config.js', 'utf8')});
    if (file === 'relay-config.js') return route.fulfill({contentType: 'text/javascript', body: `export default {enabled:${Boolean(options.relay)}};`});
    if (file === 'data/news.json') return failStatic ? route.fulfill({status: 503}) : route.fulfill({json: collection()});
    let body = file.endsWith('.js') ? await readerSource(file) : await readFile(`_site/${file}`, 'utf8');
    if (file.endsWith('index.html') && options.swahiliEmbedded) {
      const data = JSON.stringify(options.swahiliEmbedded).replaceAll('<', '\\u003c');
      body = body.replace('<head>', () => `<head><script id="swahili-headlines" type="application/json">${data}</script>`);
    }
    if (file.endsWith('index.html') && options.proxy) body = body.replace('<head>', '<head><base href="/news-assets/">');
    if (file.endsWith('index.html') && options.omitOptions) body = body.replace('id="source-options"', 'id="unavailable-options"');
    if (file.endsWith('index.html') && options.fallback) {
      const data = JSON.stringify(options.fallback).replaceAll('<', '\\u003c');
      body = body.replace('</body>', () => `<script id="atomstr-headlines" type="application/json">${data}</script></body>`);
    }
    return route.fulfill({contentType: file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html', body});
  });
  const path = locale === 'pt-BR' ? 'br' : locale === 'pt-PT' ? 'pt' : locale;
  await page.goto(`https://locales.test/${path}/`);
  return {page, errors, assets, failStatic() {failStatic = true;}};
}
async function ready(page: Page) {
  await page.waitForFunction(() => document.querySelector('#world-news')?.getAttribute('aria-busy') === 'false');
}
async function finish(page: Page, locale: string, states: Record<string, SourceState> = {}) {
  const values = Object.fromEntries(EDITION_SOURCES[locale]!.map(source => [source.id, states[source.id] || entry()]));
  await page.waitForFunction(() => window.finishMirrors);
  await page.evaluate(entries => window.finishMirrors!(entries), values);
}

test('same-origin fallback works during a relay failure and prefers fresh verified headlines', async t => {
  const locale = 'zh';
  const [first, second, third, fourth] = EDITION_SOURCES[locale]!;
  const now = Date.now();
  const builtAt = new Date(now - 60_000).toISOString();
  const cachedAt = new Date(now - 30_000).toISOString();
  const olderAt = new Date(now - 120_000).toISOString();
  const expiredAt = new Date(now - 8 * 24 * 60 * 60_000).toISOString();
  const item = (title: string, publishedAt: string | null = builtAt) =>
    ({...story(title), publishedAt, url: `https://publisher.example/${encodeURIComponent(title)}`});
  const {page, errors} = await setup(t, locale, {
    failStatic: true,
    mirrorCache: {
      [first!.id]: {...entry([item('Newer browser headline', cachedAt)], 'failure'), lastSuccessAt: cachedAt},
      [fourth!.id]: {...entry([item('Older browser headline', olderAt)], 'failure'), lastSuccessAt: olderAt},
    },
    fallback: {
      [first!.id]: {lastSuccessAt: builtAt, stories: [item('Older build headline')]},
      [second!.id]: {lastSuccessAt: builtAt, stories: [item('來自同一網站的新聞')]},
      [third!.id]: {lastSuccessAt: builtAt, stories: [item('Expired', expiredAt), item('Undated', null)]},
      [fourth!.id]: {lastSuccessAt: builtAt, stories: [item('Newer build headline')]},
    },
  });
  await page.waitForFunction(() => window.rejectMirrors);
  await page.evaluate(() => window.rejectMirrors!());
  await ready(page);
  const headlines = await page.locator('#world-news h3').allTextContents();
  assert.deepEqual(headlines.sort(), ['Newer browser headline', 'Newer build headline', '來自同一網站的新聞'].sort());
  assert.equal(await page.getByRole('link', {name: '來自同一網站的新聞'}).getAttribute('href'),
    item('來自同一網站的新聞').url);
  assert.deepEqual(errors, []);
});

test('Portuguese source search, persistence and enable-all remain usable with cached headlines', async t => {
  const locale = 'pt-BR', first = EDITION_SOURCES[locale]![0]!, second = EDITION_SOURCES[locale]![1]!, tr = translator(locale);
  const {page, errors} = await setup(t, locale, {saved: JSON.stringify([second.id, 'unknown-source']), mirrorCache: {[first.id]: entry([story()], 'failure')}});
  await page.waitForFunction(() => window.finishMirrors);
  assert.equal(await page.locator('#world-news h3').first().textContent(), 'Original publisher headline');
  await page.locator('#relay-status').click();
  await page.locator('#feed-status-dialog #source-picker > summary').click();
  assert.equal(await page.locator(`#source-options input[value="${second.id}"]`).isChecked(), false);
  await page.locator('#source-search').fill('nonexistent publisher');
  assert.equal(await page.locator('#no-matching-sources').isVisible(), true);
  await page.locator('#source-search').fill(first.name);
  assert.equal(await page.locator('#no-matching-sources').isVisible(), false);
  await page.evaluate(() => {const label=document.querySelector('#source-options label')!; for(const node of [...label.childNodes]) if(node.nodeType===Node.TEXT_NODE) node.remove();});
  await page.locator('#source-search').fill('');
  await finish(page, locale, {[first.id]: entry([story()])});
  await ready(page);
  await page.evaluate(() => {for (const input of document.querySelectorAll<HTMLInputElement>('#source-options input:checked')) input.click();});
  assert.equal(await page.locator('#world-news .empty').textContent(), tr('No sources selected.'));
  await page.keyboard.press('Escape');
  await page.locator('.enable-all-empty').click();
  await page.locator('#relay-status').click();
  assert.equal(await page.locator('#source-options input:checked').count(), EDITION_SOURCES[locale]!.length);
  assert.equal(await page.locator('#enable-all-sources').isDisabled(), true);
  await page.locator(`#source-options input[value="${first.id}"]`).uncheck();
  await page.locator(`#source-options input[value="${first.id}"]`).check();
  await page.locator(`#source-options input[value="${first.id}"]`).uncheck();
  await page.locator('#enable-all-sources').click();
  assert.equal(await page.locator('#world-news h3').first().textContent(), 'Original publisher headline');
  assert.deepEqual(errors, []);
});

test('localized polling retains stories on failures, serializes loads and reports partial publisher availability', async t => {
  const locale = 'fr', first = EDITION_SOURCES.fr![0]!, second = EDITION_SOURCES.fr![1]!, tr = translator(locale);
  const cached = collection(); cached.sources.stringer = entry([{...story('Cached Stringer reporting'), atomstr: false}]);
  const {page, errors} = await setup(t, locale, {relay: true, cachedCollection: cached, saved: 'invalid-json'});
  await page.waitForFunction(() => window.finishStringer && window.finishMirrors);
  assert.equal(await page.locator('#stringer-news h3').textContent(), 'Cached Stringer reporting');
  await page.clock.fastForward(300_000);
  assert.equal(await page.evaluate(() => window.mirrorCalls), 1);
  await page.evaluate(({id, value}) => window.emitMirror!(id, value), {id: first.id, value: entry([{...story(), mirroredVia: 'Bluesky'}])});
  await page.clock.fastForward(200);
  assert.equal(await page.locator('#world-news h3').first().textContent(), 'Original publisher headline');
  assert.equal(await page.locator('.mirror-provenance').textContent(), tr('via {network} / Atomstr', {network: 'Bluesky'}));
  await finish(page, locale, {[first.id]: entry([story()]), [second.id]: entry([], 'failure')});
  await page.evaluate(value => window.finishStringer!(value), cached);
  await ready(page);
  assert.ok((await page.locator('#relay-status-details').textContent() ?? '').includes(tr('Partial')));
  await page.clock.fastForward(300_000);
  await page.waitForFunction(() => window.mirrorCalls === 2);
  await page.evaluate(() => {window.failStringer!();window.rejectMirrors!();});
  await ready(page);
  assert.equal(await page.locator('#world-news h3').first().textContent(), 'Original publisher headline');
  assert.deepEqual(errors, []);
});

test('localized initial outages, denied preferences and import initialization failures remain honest', async t => {
  const locale = 'es', tr = translator(locale);
  const {page, errors} = await setup(t, locale, {storageDenied: true, failStatic: true, saved: '17'});
  await finish(page, locale, Object.fromEntries(EDITION_SOURCES.es!.map(source => [source.id, entry([], 'failure')])));
  await ready(page);
  assert.equal(await page.locator('#refresh-status').textContent(), tr('The news collection is unavailable. We’ll retry automatically.'));
  await page.locator('#relay-status').click();
  await page.locator('#feed-status-dialog #source-picker > summary').click();
  await page.locator('#source-options input').first().uncheck();
  await page.locator('#enable-all-sources').click();
  assert.equal(await page.locator('#world-news article').count(), 0);
  assert.deepEqual(errors, []);
  const failed = await setup(t, 'ar', {cacheThrows: true});
  await ready(failed.page);
  assert.equal(await failed.page.locator('#refresh-status').textContent(), translator('ar')('The news collection is unavailable. We’ll retry automatically.'));
  assert.equal(await failed.page.locator('html').getAttribute('dir'), 'rtl');
  assert.deepEqual(failed.errors, []);
});

test('localized fully successful relay collections and fallback preferences keep each catalogue isolated', async t => {
  const locale = 'de';
  const {page, errors, assets} = await setup(t, locale, {relay: true, saved: JSON.stringify(['unknown', 17])});
  await page.waitForFunction(() => window.finishStringer && window.finishMirrors);
  await finish(page, locale);
  const approved = [...STRINGER_MEDIA][0]!;
  const reporting = collection(); reporting.sources.stringer = entry([{...story('Approved reporting'), url: approved[0], publishedAt: null, atomstr: false}]);
  await page.evaluate(value => window.finishStringer!(value), reporting);
  await ready(page);
  assert.ok((await page.locator('#relay-status-details').textContent() ?? '').includes(translator(locale)('Loaded')));
  assert.equal(await page.locator('#source-search').isVisible(), false);
  await page.waitForFunction(() => document.querySelector('#stringer-news .story-placeholder'));
  assert.ok(assets.includes(approved[1].image!.replace('./', '')));
  assert.equal(await page.locator('#source-options input:checked').count(), EDITION_SOURCES.de!.length);
  assert.deepEqual(errors, []);
});


test('the homepage proxy keeps locale navigation visible and a missing optional options list does not break a refresh', async t => {
  const {page, errors} = await setup(t, 'fr', {proxy: true, omitOptions: true});
  await finish(page, 'fr');
  await ready(page);
  const switcher = page.locator('footer').getByRole('navigation', {name: translator('fr')('Language')});
  assert.equal(await switcher.isVisible(), true);
  const navigation = await switcher.boundingBox();
  const utilities = await page.locator('.footer-notes').boundingBox();
  const firstLink = await switcher.getByRole('link').first().boundingBox();
  assert.ok(navigation && utilities && firstLink);
  assert.ok(Math.abs(firstLink.x - utilities.x) <= 1,
    'Language links align with the footer utilities on mobile');
  assert.ok(navigation.y >= utilities.y + utilities.height,
    'Language links wrap onto a separate row on mobile');
  assert.ok(await switcher.evaluate(nav => nav.scrollWidth <= nav.clientWidth));
  assert.equal(await page.locator('#source-options').count(), 0);
  assert.equal(await page.locator('#refresh-status').textContent(), '');
  assert.deepEqual(errors, []);
});

test('published edition polls same-origin headlines and retains them through an outage without a relay query', async t => {
  const [first, partial, empty] = EDITION_SOURCES.fr!;
  const {page, failStatic} = await setup(t, 'fr', {published: true, mirrorCache: {
    [first!.id]: entry([story('Published French headline')]),
    [partial!.id]: entry([{...story('Partial headline'), url: 'https://publisher.example/partial'}], 'failure'),
    [empty!.id]: entry([], 'failure'),
  }});
  await ready(page);
  assert.ok((await page.locator('#world-news h3').allTextContents()).includes('Published French headline'));
  assert.equal(await page.evaluate(() => window.mirrorCalls), undefined);
  failStatic();
  await page.clock.fastForward(300000);
  await ready(page);
  assert.ok((await page.locator('#world-news h3').allTextContents()).includes('Published French headline'));
  assert.equal(await page.evaluate(() => window.mirrorCalls), undefined);
});

test('published editions report an expired headline collection', async t => {
  const {page} = await setup(t, 'fr', {published: true, expired: true});
  await ready(page);
  assert.equal(await page.locator('#world-news article').count(), 0);
  assert.equal(await page.evaluate(() => window.mirrorCalls), undefined);
});

test('a newer Spanish HTML preview supplements the full edition and desktop readers can expand every headline', async t => {
  const sources = EDITION_SOURCES.es!.slice(0, 2);
  const recent = '2026-10-19T13:00:00.000Z';
  const headlines = (id: string, count: number) => Array.from({length: count}, (_, i) =>
    ({...story(`${id} ${i}`), url: `https://publisher.example/${id}/${i}`}));
  const full = Object.fromEntries(sources.map(({id}, i) => [id, entry(headlines(id, i ? 30 : 25))]));
  const fallback = Object.fromEntries(sources.map(({id}) => [id, {
    lastSuccessAt: recent, stories: [...headlines(id, 7), {...story(`${id} recent`), publishedAt: recent, url: `https://publisher.example/${id}/recent`}],
  }]));
  const cached = collection();
  for (const source of Object.values(cached.sources)) source.lastSuccessAt = at;
  cached.sources.stringer = entry([{...story('Stringer reporting'), credits: 'Reporter', summary: 'Reporting', atomstr: false}]);
  const {page, errors, failStatic} = await setup(t, 'es', {
    published: true, expired: true, clockTime: recent, fallback, mirrorCache: full, publishedSnapshotCache: cached,
  });
  await ready(page);
  assert.equal(await page.locator('#world-news article').count(), 57);
  assert.equal(await page.locator('#world-news article:visible').count(), 5);
  await page.setViewportSize({width: 1280, height: 900});
  const more = page.locator('#world-more');
  await page.waitForFunction(() => document.querySelectorAll('#world-news article:not([hidden])').length < 5);
  assert.equal(await more.textContent(), 'Mostrar más titulares');
  await more.click();
  assert.equal(await page.locator('#world-news article:visible').count(), 57);
  assert.equal(await more.getAttribute('aria-expanded'), 'true');
  await more.click();
  assert.equal(await more.getAttribute('aria-expanded'), 'false');
  await page.locator('#relay-status').click();
  await page.locator('#feed-status-dialog #source-picker > summary').click();
  await page.locator(`#source-options input[value="${sources[0]!.id}"]`).uncheck();
  assert.equal(await page.locator('#world-news article').count(), 31);
  failStatic();
  await page.reload();
  await ready(page);
  assert.equal(await page.locator('#world-news article').count(), 31);
  assert.deepEqual(errors, []);
});

test('published localized editions restore valid edition and Stringer caches during an outage', async t => {
  const locale = 'fr', first = EDITION_SOURCES.fr![0]!;
  const cachedEdition = {generatedAt: at, sources: {[first.id]: entry([story('Retained published headline')])}};
  const cachedCollection = collection();
  for (const source of Object.values(cachedCollection.sources)) source.lastSuccessAt = at;
  cachedCollection.sources.stringer = entry([{...story('Retained Stringer reporting'), credits: 'Reporter', summary: 'Reporting', atomstr: false}]);
  const {page, errors} = await setup(t, locale, {
    published: true, failStatic: true, clockTime: at,
    publishedEditionCache: JSON.stringify(cachedEdition),
    publishedSnapshotCache: cachedCollection,
  });
  await ready(page);
  assert.ok((await page.locator('#world-news h3').allTextContents()).includes('Retained published headline'));
  assert.ok((await page.locator('#stringer-news h3').allTextContents()).includes('Retained Stringer reporting'));
  assert.deepEqual(errors, []);
});

test('published localized editions ignore corrupt and empty persisted edition caches', async t => {
  for (const raw of ['{corrupt', JSON.stringify({generatedAt: at, sources: {}})]) {
    const {page, errors} = await setup(t, 'fr', {
      published: true, failStatic: true, publishedEditionCache: raw,
    });
    await ready(page);
    assert.equal(await page.locator('#world-news article').count(), 0);
    assert.deepEqual(errors, []);
  }
});

test('published edition cache writes remain optional when browser storage is denied', async t => {
  const first = EDITION_SOURCES.fr![0]!;
  const {page, errors} = await setup(t, 'fr', {
    published: true, storageDenied: true, clockTime: at,
    mirrorCache: {[first.id]: entry([story('Fresh published headline')])},
  });
  await ready(page);
  assert.ok((await page.locator('#world-news h3').allTextContents()).includes('Fresh published headline'));
  assert.deepEqual(errors, []);
});

test('Swahili offline startup compares each embedded source with its saved collection', async t => {
  const cached = entry([story('Saved headline')]);
  const older = {...entry([story('Older embedded headline')]), lastSuccessAt: '2026-10-18T12:00:00.000Z'};
  const newer = {...entry([{...story('Newer embedded headline'), url: 'https://publisher.example/newer'}]), lastSuccessAt: '2026-10-20T12:00:00.000Z'};
  const {page} = await setup(t, 'sw', {
    published: true, failStatic: true, clockTime: at,
    publishedEditionCache: JSON.stringify({generatedAt: at, sources: {'sw-rfi': cached, 'sw-bbc': cached}}),
    swahiliEmbedded: {'sw-rfi': older, 'sw-bbc': newer},
  });
  await ready(page);
  const titles = await page.locator('#world-news h3').allTextContents();
  assert.ok(titles.includes('Saved headline'));
  assert.ok(titles.includes('Newer embedded headline'));
  assert.ok(!titles.includes('Older embedded headline'));
});
