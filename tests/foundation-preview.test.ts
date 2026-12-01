import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { load } from 'cheerio';
import { embedFoundationPreviews } from '../scripts/foundation-preview.ts';

const editions = ['', 'ar', 'es', 'fr', 'ru', 'zh'];
const routes = ['mission', 'about', 'awards', 'contact', 'get-involved'];
const fixture = `<!doctype html><main><h2 id="signup" onmouseover="evil()">GET IN TOUCH</h2>
  <a href="/about?ref=test">ABOUT</a><a href="#signup">Anchor</a><a href="https://example.com/">External</a>
  <a href="javascript:evil()">Invalid</a><a href="https://[">Malformed</a>
  <img src="/image.jpg"><img src="http://example.com/image.jpg"><span>Text</span>
  <form><input name="email"></form><astro-island><p>Visible</p></astro-island><iframe src="/embed"></iframe>
  <script>evil()</script></main>`;
const reader = `<!doctype html><main id="main"></main><nav class="edition-switcher">
  <a hreflang="en" href="../">English</a><a hreflang="es" href="../es/">Español</a>
  <a hreflang="de" href="../de/">Deutsch</a></nav>
  <a href="https://stringerjournalism.org/about?lang=es">Quiénes somos</a>
  <a href="https://stringerjournalism.org/mission?lang=es#signup">Signup</a>
  <a href="https://stringerjournalism.org/courageous-stories">Stories</a>`;
const html = (body: string) => new Response(body, {headers: {'content-type': 'text/html'}});

test('PR previews embed all five foundation pages in each supported edition', async t => {
  const directory = await mkdtemp(join(tmpdir(), 'foundation-preview-'));
  t.after(() => rm(directory, {recursive: true, force: true}));
  for (const edition of editions) {
    await mkdir(join(directory, edition), {recursive: true});
    await writeFile(join(directory, edition, 'index.html'), reader);
  }
  const sources: string[] = [];
  await embedFoundationPreviews(directory, async input => {
    sources.push(new URL(String(input)).pathname.slice(1));
    return html(fixture);
  });
  assert.deepEqual(sources, routes);
  for (const edition of editions) {
    const $ = load(await readFile(join(directory, edition, 'index.html'), 'utf8'));
    assert.equal($('template').length, routes.length);
    assert.equal($('a').filter((_, node) => $(node).text() === 'Quiénes somos').attr('href'), '?foundation=about');
    assert.equal($('a').filter((_, node) => $(node).text() === 'Signup').attr('href'), '?foundation=mission#signup');
    assert.equal($('a[hreflang=de]').attr('data-foundation-edition'), undefined);
    assert.equal($('a[hreflang=es]').attr('data-foundation-edition'), '');
    assert.equal($('a[href$=courageous-stories]').length, 1);
    const page = load($('#foundation-about').html()!);
    assert.equal(page('h1').text(), 'Quiénes somos');
    if (edition) assert.notEqual(page('h2').text(), 'GET IN TOUCH');
    assert.equal(page('h2').attr('id'), 'signup');
    assert.equal(page('a[href="?ref=test&foundation=about"]').length, 1);
    assert.equal(page('a[href="?foundation=about#signup"]').length, 1);
    assert.equal(page('a[href="https://example.com/"]').length, 1);
    assert.equal(page('a[href^="https://stringerjournalism.org/about?lang="]').length, 1);
    assert.equal(page('img[src]').attr('src'), 'https://stringerjournalism.org/image.jpg');
    assert.equal(page('img[src]').length, 1);
    assert.equal(page('form, script, iframe, astro-island, [onmouseover], a[href^="javascript:"]').length, 0);
    assert.match(page('main').text(), /Visible/);
  }
  await assert.rejects(embedFoundationPreviews(directory, async () => new Response(null, {status: 503})), /source unavailable/);
  await assert.rejects(embedFoundationPreviews(directory, async () => new Response('not HTML')), /source unavailable/);
  await assert.rejects(embedFoundationPreviews(directory, async () => html('<p>Missing main</p>')), /Missing foundation page/);
});
