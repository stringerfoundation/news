
import { readerSource } from './reader-source.ts';
import test from 'node:test';
import type { TestContext } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { Page, Route } from '@playwright/test';
import { launchBrowser } from '../scripts/browser.ts';
import { SOURCES } from '../news-model.ts';
import type { Snapshot, Story } from '../relay/types.ts';
import type { FeedLoadTiming } from '../relay/reader.ts';

declare global {
  interface Window {
    cached: Snapshot | null;
    finish: (value: Snapshot) => void;
    fail: () => void;
    readerCalls: number;
    readerCallbacks: {
      report: (message: string) => void;
      partial: (value: Snapshot) => void;
      timing: (value: Record<string, FeedLoadTiming>) => void;
    };
  }
}

const time = '2026-01-01T00:00:00.000Z';
const snapshot = (): Snapshot => ({
  schemaVersion: 2,
  generatedAt: time,
  sources: Object.fromEntries(
    SOURCES.map(({ id }) => [
      id,
      { stories: [], attemptedAt: time, lastSuccessAt: null, status: 'paused', error: null },
    ]),
  ) as Snapshot['sources'],
});
const story = (url = 'https://example.org/story'): Story => ({
  title: 'Synthetic reporting',
  url,
  summary: 'Reporting',
  credits: 'Reporter',
  publishedAt: null,
  image: null,
});
function sourceState(snapshot: Snapshot, id: string) {
  const state = snapshot.sources[id];
  assert.ok(state, `Missing test source state: ${id}`);
  return state;
}
const reader = `export const cachedRelaySnapshot=()=>window.cached;
export async function readRelaySnapshot(config,report,partial,timing){window.readerCalls=(window.readerCalls||0)+1;window.readerCallbacks={report,partial,timing};return new Promise((resolve,reject)=>{window.finish=resolve;window.fail=()=>reject(new Error('Offline'));});}`;
async function setup(t: TestContext, cached: Snapshot | null = null, images = true, {incompletePublisherLinks = false, missingMenu = false, cdn}: {incompletePublisherLinks?: boolean; missingMenu?: boolean; cdn?: (route: Route) => Promise<void>} = {}): Promise<Page> {
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const page = await browser.newPage();
  const pageError = missingMenu ? page.waitForEvent('pageerror') : null;
  await page.clock.install();
  await page.addInitScript((value) => {
    window.cached = value;
  }, cached);
  await page.route('https://reader.test/**', async (route) => {
    const file = new URL(route.request().url()).pathname.slice(1) || 'index.html';
    if (file === 'data/news.json') return cdn ? cdn(route) : route.fulfill({status: 404});
    if (file === 'relay-reader.js')
      return route.fulfill({ contentType: 'text/javascript', body: reader });
    if (file === 'relay-config.js')
      return route.fulfill({
        contentType: 'text/javascript',
        body: 'export default {enabled:true};',
      });
    if (file.startsWith('assets/')) return route.abort();
    let body = file.endsWith('.js') ? await readerSource(file, source => {
      if (file !== 'news-model.js') return source;
      if (!images) source = source.replace("images: source.id === 'stringer'", 'images: false');
      if (incompletePublisherLinks) source = source.replace("homepage: 'https://www.dw.com/', ", '').replace(/linkLabel: '[^']*', /g, '');
      return source;
    }) : await readFile(new URL('../' + file, import.meta.url), 'utf8');
    if (file === 'index.html' && missingMenu) body = body.replace('class="header-menu-toggle"', 'class="missing-menu"');
    return route.fulfill({
      contentType: file.endsWith('.js')
        ? 'text/javascript'
        : file.endsWith('.css')
          ? 'text/css'
          : 'text/html',
      body,
    });
  });
  await page.route('https://example.org/**', (route) => route.abort());
  await page.goto('https://reader.test/');
  if (pageError) { assert.match((await pageError).message, /Missing reader element: .header-menu-toggle/); return page; }
  await page.waitForFunction(() => window.finish);
  return page;
}
test('paused collections provide publisher links and honest empty reporting state', async (t) => {
  const page = await setup(t);
  await page.evaluate((value) => window.finish(value), snapshot());
  await page.waitForFunction(
    () => document.querySelector('#world-news')?.getAttribute('aria-busy') === 'false',
  );
  assert.match(
    (await page.locator('#world-news').textContent()) ?? '',
    /Global headlines are currently unavailable/,
  );
  assert.equal(await page.locator('.publisher-links a').count(), 5);
  assert.equal(
    await page.locator('.publisher-links a').nth(3).getAttribute('href'),
    'https://www.dw.com/',
  );
  assert.match((await page.locator('#stringer-news').textContent()) ?? '', /currently unavailable/);
});
test('progress timings, partial updates and failures retain displayed stories', async (t) => {
  const cached = snapshot();
  cached.sources.stringer = {
    ...sourceState(cached, 'stringer'),
    status: 'success',
    lastSuccessAt: time,
    stories: [story(), story('https://example.org/second')],
  };
  const page = await setup(t, cached);
  await page.evaluate(() => window.readerCallbacks.report('Loading test stories…'));
  await page.evaluate(() => window.readerCallbacks.report('Received 2 published notes. Retrying 1 missing notes…'));
  assert.match((await page.locator('#relay-status-details').textContent()) ?? '', /Retrying 1 missing notes/);
  await page.evaluate(() => {
    const now = performance.now();
    window.readerCallbacks.timing({
      bbc: { startedAt: now, durationMs: null, state: 'loading', received: 1, total: 2 },
      nyt: { startedAt: now, durationMs: 100, state: 'loaded', received: 2, total: 2 },
      dw: { startedAt: now, durationMs: null, state: 'empty', received: 0, total: 0 },
      cna: { startedAt: now, durationMs: 100, state: 'partial', received: 1, total: 3 },
    });
  });
  assert.match((await page.locator('#relay-status-details').textContent()) ?? '', /1\/2 stories/);
  assert.match((await page.locator('#relay-status-details').textContent()) ?? '', /no published stories/);
  const partial = structuredClone(cached);
  partial.sources.stringer!.stories = [];
  partial.sources.bbc = {
    ...sourceState(partial, 'bbc'),
    stories: [story('https://example.org/headline')],
    status: 'failure',
    error: 'Offline',
    unavailable: 1,
    pending: 2,
  };
  await page.evaluate((value) => window.readerCallbacks.partial(value), partial);
  assert.equal(await page.locator('#stringer-news article').count(), 2);
  await page.evaluate((value) => window.readerCallbacks.partial(value), {
    ...partial,
    generatedAt: '2025-01-01T00:00:00.000Z',
  });
  assert.equal(await page.locator('#stringer-news article').count(), 2);
  await page.evaluate(() => window.fail());
  await page.waitForFunction(
    () => document.querySelector('#world-news')?.getAttribute('aria-busy') === 'false',
  );
  assert.match((await page.locator('#refresh-status').textContent()) ?? '', /previously loaded/);
  assert.match((await page.locator('#relay-status-details').textContent()) ?? '', /1 unavailable/);
  assert.match((await page.locator('#relay-status-details').textContent()) ?? '', /2 queued/);
  assert.match((await page.locator('#relay-status-details').textContent()) ?? '', /stories received after/);
});
test('relay UI ignores unsafe links and retains image attribution', async (t) => {
  const page = await setup(t);
  await page.route('https://example.org/photo', async route => {
    await route.fulfill({ contentType: 'image/png', body: await readFile('assets/favicon-16.png') });
  });
  const value = snapshot();
  value.sources.stringer = {
    ...sourceState(value, 'stringer'),
    status: 'success',
    lastSuccessAt: time,
    stories: [
      story('javascript:bad'),
      {
        ...story(),
        image: { url: 'https://example.org/photo', alt: 'Photo', credit: 'Photographer' },
      },
      {
        ...story('https://example.org/other-story'),
        title: 'Reporting without a photo credit',
        image: { url: 'https://example.org/photo', alt: 'Another photo', credit: '' },
      },
    ],
  };
  await page.evaluate((value) => window.readerCallbacks.partial(value), value);
  assert.equal(await page.locator('#stringer-news article').count(), 2);
  const caption = page.locator('#stringer-news figcaption');
  assert.equal(await caption.textContent(), 'Photographer');
  assert.equal(await caption.locator('a, button').count(), 0);
  const credits = page.getByRole('dialog', { name: 'Credits', exact: true });
  await page.locator('footer').getByRole('button', { name: 'Credits', exact: true }).click();
  await credits.getByText('Photographer', { exact: true }).waitFor();
  await credits.getByRole('heading', { name: 'Story sources' }).waitFor();
  assert.match(await credits.innerText(), /publisher RSS feeds.*Nostr.*Atomstr/);
  assert.equal(await credits.getByRole('link').count(), 0);
  await page.evaluate((value) => window.finish(value), value);
});
test('older final snapshots are rejected and do not erase cached stories', async (t) => {
  const cached = snapshot();
  const page = await setup(t, cached);
  await page.evaluate((value) => window.finish(value), {
    ...cached,
    generatedAt: '2025-01-01T00:00:00.000Z',
  });
  await page.waitForFunction(
    () => document.querySelector('#world-news')?.getAttribute('aria-busy') === 'false',
  );
  assert.match((await page.locator('#refresh-status').textContent()) ?? '', /previously loaded/);
});
test('polling cannot start a second relay request while the current load is pending', async t => {
  const page = await setup(t);
  await page.clock.fastForward(300_000);
  assert.equal(await page.evaluate(() => window.readerCalls), 1);
  assert.equal(await page.locator('#world-news').getAttribute('aria-busy'), 'true');
  await page.evaluate(value => window.finish(value), snapshot());
  await page.waitForFunction(() => document.querySelector('#world-news')?.getAttribute('aria-busy') === 'false');
  await page.clock.fastForward(300_000);
  await page.waitForFunction(() => window.readerCalls === 2);
  await page.evaluate(value => window.finish(value), snapshot());
  await page.waitForFunction(() => document.querySelector('#world-news')?.getAttribute('aria-busy') === 'false');
});
test('missing required navigation markup fails visibly', async t => {
  await setup(t, null, true, {missingMenu: true});
});
test('publisher links use source names for missing labels and skip missing homepages', async t => {
  const page = await setup(t, null, true, {incompletePublisherLinks: true});
  await page.evaluate(value => window.finish(value), snapshot());
  await page.waitForFunction(() => document.querySelector('#world-news')?.getAttribute('aria-busy') === 'false');
  const links = await page.locator('.publisher-links a').allTextContents();
  assert.deepEqual(links, ['BBC World', 'NYT World', 'Al Jazeera', 'CNA']);
});
test('retained stories without a collection time do not invent a timestamp', async t => {
  const cached=snapshot();cached.sources.stringer={...sourceState(cached, 'stringer'),status:'failure',error:'Unavailable',stories:[story()]};
  const page=await setup(t,cached);const partial=snapshot();partial.sources.stringer={...sourceState(partial, 'stringer'),status:'failure',error:'Unavailable'};
  await page.evaluate(value=>window.readerCallbacks.partial(value),partial);
  assert.match((await page.locator('#relay-status-details').textContent()) ?? '',/Showing 1 previously collected stories\./);
  await page.evaluate(value=>window.finish(value),partial);
});

function deferredResponse() {
  let resolve!: () => void;
  const promise = new Promise<void>(done => { resolve = done; });
  return {promise, resolve};
}

test('a cold reader keeps a valid CDN snapshot when the relay fails first', async t => {
  const response = deferredResponse();
  const value = snapshot();
  value.generatedAt = new Date().toISOString();
  value.sources.stringer = {...sourceState(value, 'stringer'), status: 'success', lastSuccessAt: time, stories: [story()]};
  const page = await setup(t, null, true, {cdn: async route => {
    await response.promise;
    await route.fulfill({json: value});
  }});
  await page.evaluate(() => window.fail());
  response.resolve();
  await page.locator('#stringer-news article').waitFor();
  await page.waitForFunction(() => document.querySelector('#world-news')?.getAttribute('aria-busy') === 'false');
  assert.match(await page.locator('#refresh-status').innerText(), /previously loaded/);
});

test('CDN first paint respects cached collection and relay ordering', async t => {
  const now = Date.now();
  const dated = (hours: number) => ({...snapshot(), generatedAt: new Date(now - hours * 3600_000).toISOString()});
  for (const [cacheAge, cdnAge, relayFirst, paints] of [
    [3, 4, false, false], [4, 3, false, true], [3, 7, false, false], [3, 0, true, false],
    [0, 0, false, false],
  ] as const) {
    const gate = deferredResponse();
    const cdn = dated(cdnAge);
    cdn.sources.stringer = {...sourceState(cdn, 'stringer'), status: 'success', lastSuccessAt: time, stories: [story()]};
    const page = await setup(t, dated(cacheAge), true, {cdn: async route => {
      await gate.promise;
      await route.fulfill({json: cdn});
    }});
    if (relayFirst) {
      await page.evaluate(value => window.finish(value), dated(0));
      await page.waitForFunction(() => document.querySelector('#world-news')?.getAttribute('aria-busy') === 'false');
    }
    const delivered = cacheAge ? page.waitForEvent('requestfinished', req => req.url().endsWith('/data/news.json')) : null;
    gate.resolve();
    await delivered;
    if (paints) await page.locator('#stringer-news article').waitFor();
    if (!relayFirst) await page.evaluate(() => window.fail());
    await page.waitForFunction(() => document.querySelector('#world-news')?.getAttribute('aria-busy') === 'false');
    assert.equal(await page.locator('#stringer-news article').count(), paints ? 1 : 0);
    await page.close();
  }
});
