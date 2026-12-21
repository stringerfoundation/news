import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { launchBrowser } from '../scripts/browser.ts';
import { SOURCES } from '../news-model.ts';
import { EDITION_SOURCES } from '../edition-sources.ts';
import { isPublicAsset } from '../public-assets.ts';
import sharp from 'sharp';

test('public editions read CDN files on first load, refresh and outage without relay sockets', async t => {
  const browser = await launchBrowser();
  t.after(() => browser.close());
  const at = new Date().toISOString();
  const id = 'a'.repeat(64);
  const group = 'b'.repeat(64);
  const photo = {version: 1, title: 'Fixture', alt: 'Illustration', creator: 'Creator', attribution: 'Credit',
    url: 'https://upload.wikimedia.org/wikipedia/commons/a/ab/Example.jpg',
    filePage: 'https://commons.wikimedia.org/wiki/File:Example.jpg',
    license: 'CC-BY-4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/'};
  const publicDomainPhoto = {...photo, title: 'Public domain fixture', license: 'CC0-1.0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/'};
  const webp = await sharp({create: {width: 2, height: 2, channels: 3, background: 'skyblue'}}).webp().toBuffer();
  for (const path of ['', 'fr', 'sw']) {
    const page = await browser.newPage();
    await page.setViewportSize({width: 375, height: 850});
    await page.clock.install({time: new Date(Date.parse(at) + (path === 'fr' ? 48 : 0) * 60 * 60_000)});
    const sockets: string[] = [], files: string[] = [], externalSearches: string[] = [];
    let version = 1;
    let editionTime = at;
    let offline = false;
    let olderSnapshot = false;
    let olderHeadlineEdition = false;
    let emptyHeadlineEdition = false;
    let releaseFirstHeadline!: () => void;
    const firstHeadline = new Promise<void>(resolve => { releaseFirstHeadline = resolve; });
    let releasePreviewThumbnail!: () => void;
    const previewThumbnail = new Promise<void>(resolve => { releasePreviewThumbnail = resolve; });
    let releaseBrokenThumbnail!: () => void;
    const brokenThumbnail = new Promise<void>(resolve => { releaseBrokenThumbnail = resolve; });
    const brokenFile = 'assets/headline-thumbnails/' + 'f'.repeat(64) + '.webp';
    let firstHeadlineHeld = false;
    const publisher = path === 'sw' ? 'dw' : EDITION_SOURCES.fr![0]!.id;
    await page.routeWebSocket('**/*', socket => { sockets.push(socket.url()); socket.close(); });
    await page.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.href === photo.url) return route.fulfill({contentType: 'image/png', body: await readFile('assets/favicon-16.png')});
      if (!['reader.test', 'static.test'].includes(url.hostname)) {
        if (['api.openverse.org', 'commons.wikimedia.org', 'gfdwwnbuul.execute-api.eu-west-1.amazonaws.com'].includes(url.hostname)) externalSearches.push(url.href);
        return route.abort();
      }
      const file = url.pathname.slice(1);
      if (file.endsWith('.json')) {
        assert.equal(url.hostname, 'reader.test');
        files.push(file);
        if (path === 'fr' && file === `${path}/headlines.json` && !firstHeadlineHeld) {
          firstHeadlineHeld = true;
          await firstHeadline;
        }
        if (offline) return route.fulfill({status: 503});
        const entry = (name: string) => ({
          attemptedAt: at, lastSuccessAt: at, status: 'success', error: null,
          stories: [{title: name === SOURCES[2]!.id ? 'Unchanged headline' : name + version, url: 'https://example.org/' + name, summary: file.endsWith('headlines.json') ? '' : 'Reporting', credits: 'Reporter',
            publishedAt: at, image: null, noteId: name === SOURCES[1]!.id ? 'c'.repeat(64) : id, clusterId: group}],
        });
        const thumbnailPath = `assets/headline-thumbnails/${String(version).padStart(64, '0')}.webp`;
        const thumbnail = {file: thumbnailPath, image: photo, suggested: version === 1};
        const publicDomainThumbnail = {file: 'assets/headline-thumbnails/' + 'a'.repeat(64) + '.webp', image: publicDomainPhoto, suggested: version === 1};
        if (file === 'data/news.json') return route.fulfill({json: {
          generatedAt: olderSnapshot ? new Date(Date.parse(editionTime) - 10_000).toISOString() : editionTime, schemaVersion: 2, sources: Object.fromEntries(SOURCES.map((source, index) => {
            const result = entry(source.id);
            if (!path && index === 3 && version === 1) result.stories[0]!.title = 'Jordan to execute three men';
            if (!path && index === 0) result.stories.push({...result.stories[0]!, title: 'Expanded headline with a delayed missing thumbnail that wraps on mobile',
              url: 'https://example.org/expanded', publishedAt: new Date(Date.parse(at) - 60_000).toISOString()});
            return [source.id, result];
          })),
          illustrations: {['c'.repeat(64)]: photo, invalid: {}},
          thumbnails: Object.fromEntries([...SOURCES.map((source, index) => [`https://example.org/${source.id}`, index === 0 ? thumbnail : index === 2 ? publicDomainThumbnail : index === 3 && version === 1 ? thumbnail : null]),
            ['https://example.org/expanded', {...thumbnail, file: brokenFile}],
            ['https://example.org/invalid-type', false],
            ['https://example.org/invalid-path', {file: '../outside.webp', image: photo, suggested: false}],
            ['https://example.org/invalid-credits', {file: thumbnailPath, image: {...photo, alt: ''}, suggested: false}],
          ]),
        }});
        if (file.endsWith('headlines.json')) {
          const generatedAt = olderHeadlineEdition ? new Date(Date.parse(editionTime) - 24 * 60 * 60_000).toISOString() : editionTime;
          const publisherEntry = emptyHeadlineEdition ? {...entry(publisher), stories: []} : entry(publisher);
          return route.fulfill({json: {generatedAt, sources: {[publisher]: publisherEntry}, thumbnails: {[`https://example.org/${publisher}`]: thumbnail}}});
        }
        return route.fulfill({json: {generatedAt: editionTime, sources: {[publisher]: entry(publisher)}, thumbnails: {[`https://example.org/${publisher}`]: thumbnail}}});
      }
      if (!file || file.endsWith('/')) {
        let html = await readFile(`_site/${file}index.html`, 'utf8');
        if (!path) html = html.replace(/(src|href)="\.\/(?!")/g, '$1="https://static.test/')
          .replace('<script type="module"', '<script type="module" data-feed-root="https://reader.test/"');
        if (path === 'fr') html = html.replace('</head>', '<meta name="preview-commit" content="archived-fixture"></head>');
        if (path) {
          const embedded = path === 'sw' ? null : {unavailable: null, [publisher]: {lastSuccessAt: at, stories: [{title: 'Embedded headline', url: `https://example.org/${publisher}`,
            summary: file.endsWith('headlines.json') ? '' : 'Reporting', credits: 'Reporter', publishedAt: at, image: null}]}};
          const script = `<script id="atomstr-headlines" type="application/json">${JSON.stringify(embedded)}</script>`;
          html = html.includes('id="atomstr-headlines"') ? html.replace(/<script[^>]*id="atomstr-headlines"[^>]*>[\s\S]*?<\/script>/, script) : html.replace('</head>', `${script}</head>`);
        }
        return route.fulfill({contentType: 'text/html', body: html});
      }
      if (!isPublicAsset(file)) return route.abort();
      if (file.startsWith('assets/headline-thumbnails/')) {
        assert.equal(url.hostname, 'reader.test', file);
        if (!path && file.endsWith('1'.padStart(64, '0') + '.webp')) await previewThumbnail;
        if (file === brokenFile) {
          await brokenThumbnail;
          return route.fulfill({status: 404});
        }
        return route.fulfill({contentType: 'image/webp', body: webp});
      }
      if (!path) assert.equal(url.hostname, 'static.test', file);
      return route.fulfill({headers: {'access-control-allow-origin': '*'}, contentType: file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'image/png', body: await readFile('_site/' + file)});
    });
    await page.goto('https://reader.test/' + (path ? path + '/' : ''), {waitUntil: 'domcontentloaded'});
    if (path === 'fr') {
      await page.locator('#world-news h3').filter({hasText: 'Embedded headline'}).waitFor();
      assert.deepEqual(externalSearches, []);
      releaseFirstHeadline();
    }
    const ready = () => page.locator('#stringer-news[aria-busy="false"] article').first().waitFor();
    await ready();
    assert.equal(await page.locator('#stringer-news h3').first().textContent(), 'stringer1');
    assert.ok(await page.locator('#world-news article').count());
    if (!path) await page.setViewportSize({width: 320, height: 850});
    if (path === 'fr') {
      await page.locator('#world-news img[data-suggested]').first().waitFor();
      assert.equal(await page.getByText('Image suggérée automatiquement', {exact: true}).count(), 0);
    }
    if (!path) {
      const country = page.locator('#world-news article').filter({hasText: 'Jordan to execute three men'});
      await country.waitFor();
      assert.equal(await country.locator('img').count(), 0, 'Discard stale country suggestions');
      const preview = page.locator('#world-news article').filter({has: page.locator('.image-loading img[src$="1.webp"]')});
      await preview.waitFor();
      assert.equal((await preview.locator('.story-body').boundingBox())?.width, (await preview.boundingBox())?.width);
      releasePreviewThumbnail();
      await page.locator('#world-news .wire-thumbnail:not(.image-loading) img[src$="1.webp"]').waitFor();
      await page.locator('#world-more').click();
      const expanded = page.locator('#world-news article').filter({hasText: 'Expanded headline'});
      const body = expanded.locator('.story-body');
      await expanded.locator('.image-loading').waitFor();
      const pending = await body.boundingBox();
      assert.equal(pending?.width, (await expanded.boundingBox())?.width);
      releaseBrokenThumbnail();
      await expanded.locator('.image-load-failed').waitFor();
      assert.deepEqual(await body.boundingBox(), pending);
      await page.locator('#world-more').click();
      const img = page.locator('#world-news .wire-thumbnail img').first();
      await img.evaluate(image => (image as HTMLImageElement).decode());
      assert.equal(await img.getAttribute('alt'), 'Illustration');
      assert.match(await img.getAttribute('src') || '', /assets\/headline-thumbnails\//);
      assert.ok(await page.locator('#world-news .wire-thumbnail figcaption button[aria-label*="credits" i]').count());
      const suggestedCard = img.locator('xpath=ancestor::article');
      assert.equal(await suggestedCard.getByText('Automatically suggested image', {exact: true}).count(), 0);
      assert.equal(await img.getAttribute('aria-description'), null);
      await suggestedCard.locator('.image-credit-button').click();
      const credits = page.locator('dialog[aria-labelledby="image-credit-title"] .image-credit-entry').first();
      await credits.waitFor();
      assert.match(await credits.textContent() || '', /Creator/);
      assert.match(await credits.textContent() || '', /CC BY 4\.0/);
      assert.match(await credits.textContent() || '', /Thumbnail resized and converted to WebP/);
      await page.locator('dialog[aria-labelledby="image-credit-title"] .reader-dialog-close').click();
      const publicDomainCard = page.locator('#world-news article').filter({has: page.locator('h3', {hasText: 'Unchanged headline'})}).first();
      await publicDomainCard.locator('img[data-suggested]').waitFor();
      await publicDomainCard.locator('img').evaluate(img => img.setAttribute('data-before-approval', 'true'));
      assert.equal(await publicDomainCard.locator('.image-credit-button').count(), 0);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
      await page.locator('#world-news .wire-thumbnail[data-published-miss="true"] .story-placeholder:visible').first().waitFor();
      await page.locator('#relay-status').click();
      await page.locator('#headline-image-status li:visible').filter({hasText: 'Image unavailable'}).first().waitFor();
      await page.locator('#feed-status-dialog .reader-dialog-close').click();
    }
    const thumbnail = page.locator('#world-news .wire-thumbnail img').first();
    const oldThumbnailSrc = await thumbnail.getAttribute('src');
    version++;
    editionTime = new Date(Date.parse(at) + version * 1000).toISOString();
    const updated = page.waitForResponse('**/data/news.json');
    await page.clock.fastForward(300000);
    await updated; await ready();
    if (oldThumbnailSrc) {
      await page.waitForFunction(src => [...document.querySelectorAll<HTMLImageElement>('#world-news .wire-thumbnail img')].some(image => image.src !== src), oldThumbnailSrc);
      await thumbnail.evaluate(image => (image as HTMLImageElement).decode());
    }
    assert.equal(await page.locator('#stringer-news h3').first().textContent(), 'stringer2');
    if (path === 'fr') {
      await page.waitForFunction(() => document.querySelector('#world-news h3')?.textContent?.includes('fr-le-monde2'));
      olderHeadlineEdition = true;
      version++; editionTime = new Date(Date.parse(at) + version * 1000).toISOString();
      const oldFeed = page.waitForResponse(`**/${path}/headlines.json`);
      await page.clock.fastForward(300_000); await oldFeed;
      assert.ok(await page.locator('#world-news h3').filter({hasText: 'fr-le-monde2'}).count(), 'A 24-hour older response cannot roll back retained headlines');
      olderHeadlineEdition = false; emptyHeadlineEdition = true; version++; editionTime = new Date(Date.parse(at) + version * 1000).toISOString();
      const emptyFeed = page.waitForResponse(`**/${path}/headlines.json`);
      await page.clock.fastForward(300_000); await emptyFeed;
      assert.ok(await page.locator('#world-news h3').filter({hasText: 'fr-le-monde2'}).count(), 'An empty response cannot replace a verified edition');
      emptyHeadlineEdition = false;
    }
    if (!path) {
      const approvedCard = thumbnail.locator('xpath=ancestor::article');
      assert.equal(await approvedCard.locator('.image-suggested-label').count(), 0);
      assert.equal(await thumbnail.getAttribute('aria-description'), null);
      const approvedPublicDomainCard = page.locator('#world-news article').filter({has: page.locator('h3', {hasText: 'Unchanged headline'})}).first();
      await approvedPublicDomainCard.locator('img[data-suggested]').waitFor({state: 'detached'});
      assert.equal(await approvedPublicDomainCard.locator('img').getAttribute('data-before-approval'), 'true');
      assert.equal(await approvedPublicDomainCard.locator('.image-credit-caption').evaluate(node => (node as HTMLElement).hidden), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true);
    }
    if (!path) {
      const retainedThumbnail = await thumbnail.getAttribute('src');
      version++;
      olderSnapshot = true;
      const older = page.waitForResponse('**/data/news.json');
      await page.clock.fastForward(300000);
      await older; await ready();
      assert.equal(await page.locator('#stringer-news h3').first().textContent(), 'stringer2');
      assert.equal(await thumbnail.getAttribute('src'), retainedThumbnail);
      olderSnapshot = false;
    }
    offline = true;
    const failure = page.waitForResponse('**/data/news.json');
    await page.clock.fastForward(300000);
    await failure; await ready();
    assert.equal(await page.locator('#stringer-news h3').first().textContent(), path === 'fr' ? 'stringer4' : 'stringer2');
    assert.deepEqual(sockets, []);
    assert.deepEqual(externalSearches, []);
    assert.equal(files.filter(file => file === 'data/news.json').length, path === 'fr' ? 5 : path ? 3 : 4);
    if (path) assert.equal(files.filter(file => file === path + '/headlines.json').length, path === 'fr' ? 5 : 3);
    if (!path) {
      const before = await thumbnail.locator('xpath=ancestor::article').locator('h3').innerText();
      const headline = page.getByRole('heading', {name: before, exact: true});
      const card = page.locator('#world-news article').filter({has: headline});
      const brokenUrl = 'https://reader.test/broken-thumbnail.webp';
      await page.route(brokenUrl, route => route.fulfill({contentType: 'image/webp', body: 'invalid image bytes'}));
      await thumbnail.evaluate((node, url) => { (node as HTMLImageElement).src = url; }, brokenUrl);
      await card.locator('.image-load-failed').waitFor({state: 'attached'});
      assert.equal(await headline.textContent(), before);
      assert.equal(await card.locator('.image-credit-button').count(), 0);
      assert.equal(await card.locator('[aria-label="Image unavailable"]').count(), 1);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    }
    if (!path) {
      await page.clock.setSystemTime(new Date(Date.parse(at) + 7 * 60 * 60_000));
      await page.clock.fastForward(30_000);
      await page.waitForFunction(() => document.querySelector('#refresh-status')?.textContent?.includes('last verified at'));
      assert.match(await page.locator('#refresh-status').textContent() || '', /last verified at .* (UTC|GMT)/);
      assert.equal(await page.locator('#stringer-news h3').first().textContent(), 'stringer2');
      offline = false;
      version++;
      editionTime = new Date(Date.parse(at) + 7 * 60 * 60_000).toISOString();
      const recovered = page.waitForResponse('**/data/news.json');
      await page.clock.fastForward(300_000);
      await recovered;
      await page.waitForFunction(() => document.querySelector('#refresh-status')?.textContent === '');
      assert.equal(await page.locator('#stringer-news h3').first().textContent(), 'stringer4');
      offline = true;
      await page.clock.setSystemTime(new Date(Date.parse(at) + 32 * 60 * 60_000));
      await page.reload();
      await page.locator('#stringer-news h3').filter({hasText: 'stringer4'}).waitFor();
      await page.locator('#world-news[aria-busy="false"]').waitFor();
      assert.match(await page.locator('#refresh-status').textContent() || '', /last verified at .* (UTC|GMT)/);
      assert.equal(await page.locator('#stringer-news h3').first().textContent(), 'stringer4', 'English cold reload keeps its cached verified collection offline');
    }
    if (path === 'fr') {
      await page.clock.setSystemTime(new Date(Date.parse(at) + 48 * 60 * 60_000));
      offline = true;
      await page.reload();
      await page.locator('#world-news h3').filter({hasText: 'fr-le-monde2'}).waitFor();
      await page.locator('#stringer-news[aria-busy="false"]').waitFor();
      assert.match(await page.locator('#refresh-status').textContent() || '', /vérifiée.*\d{1,2}:\d{2} UTC/);
      assert.ok(await page.locator('#world-news h3').filter({hasText: 'fr-le-monde2'}).count(), 'A cold reload retains the previously verified edition while offline');
    }
    await page.close();
  }
});
