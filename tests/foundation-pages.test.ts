import assert from 'node:assert/strict';
import test from 'node:test';
import { load } from 'cheerio';
import { foundationResponse } from '../foundation/pages.ts';
import { foundationLanguages } from '../foundation/routes.ts';

const props = {
  fields: [0, {
    name: [0, 'Email'], placeholder: [0, 'Email'], successMessage: [0, 'Thank you!'],
    content: [0, '<p>GET IN TOUCH</p>'], href: [0, '/mission'],
    validation: [0, null], stray: 'plain', nested: [0, { name: [0, 'MISSION'], slug: [0, 'mission'] }],
  }],
};
const fixture = `<!doctype html><html lang="en" dir="ltr"><head><meta name="description" content="GET IN TOUCH"></head>
<body><astro-island props='${JSON.stringify(props)}'><h1> GET IN TOUCH </h1><p>Example Name</p>
<label for="Email">Email</label><input id="Email" placeholder="Email"><textarea>Original value</textarea>
<a href="/mission?campaign=test#signup">MISSION</a><a href="/">home</a><a href="https://stringerjournalism.org/">home</a>
<a href="/press">press</a><a href="//example.net/">external</a><a href="mailto:test@example.org">email</a>
<script>let original = "GET IN TOUCH"</script></astro-island></body></html>`;
function upstream() {
  return new Response(fixture, {headers: {'content-type': 'text/html', etag: '"english"'}});
}
test('each foundation page offers six editions and preserves forms, fragment links and hydration data', async () => {
  for (const page of ['mission', 'about', 'awards', 'contact', 'get-involved']) {
    for (const lang of Object.keys(foundationLanguages)) {
      const url = new URL(`https://stringerjournalism.org/${page}?campaign=test&lang=${lang}`);
      const result = await foundationResponse(new Request(url), upstream(), '');
      const $ = load(await result.text());
      assert.equal($('html').attr('lang'), lang);
      assert.equal($('html').attr('dir'), lang === 'ar' ? 'rtl' : 'ltr');
      assert.equal(result.headers.get('content-language'), lang);
      assert.equal(result.headers.get('etag'), null);
      assert.equal(result.headers.get('cache-control'), 'private, no-store');
      assert.match(result.headers.get('set-cookie')!, /HttpOnly/);
      assert.equal($('nav a').length, 6);
      assert.equal($('nav a[aria-current]').attr('hreflang'), lang);
      assert.equal($('nav a[hreflang=es]').attr('href'), `/${page}?campaign=test&lang=es`);
      assert.equal($('input').attr('id'), 'Email');
      assert.equal($('textarea').text(), 'Original value');
      assert.equal($('script').text(), 'let original = "GET IN TOUCH"');
      assert.equal($('p').text(), 'Example Name');
      if (lang === 'en') continue;
      assert.notEqual($('h1').text().trim(), 'GET IN TOUCH');
      assert.equal($('a').first().attr('href'), `/mission?campaign=test&lang=${lang}#signup`);
      assert.equal($('a').eq(1).attr('href'), `/${lang}/`);
      const state = JSON.parse($('astro-island').attr('props')!) as typeof props;
      assert.equal(JSON.stringify(state).includes('<p>GET IN TOUCH</p>'), false);
      assert.equal(JSON.stringify(state).includes('"name":[0,"Email"]'), true);
    }
  }
});
test('foundation pages respect saved choices, unknown languages, HEAD, and upstream passthrough', async () => {
  const request = (path: string, method = 'GET') => new Request('https://example.org' + path, {method});
  assert.equal((await foundationResponse(request('/mission'), upstream(), 'ru')).headers.get('content-language'), 'ru');
  const head = await foundationResponse(request('/about/?lang=ar', 'HEAD'), upstream(), '');
  assert.equal(await head.text(), '');
  assert.equal(head.headers.get('set-cookie'), null);
  assert.equal((await foundationResponse(request('/about?lang=invalid'), upstream(), 'pt-PT')).headers.get('content-language'), 'en');
  for (const [req, res] of [
    [request('/press'), upstream()], [request('/contact', 'POST'), upstream()],
    [request('/mission'), new Response(null, {status: 304})], [request('/about'), new Response(null)],
    [request('/awards'), new Response('asset')],
  ] as const) assert.equal(await foundationResponse(req, res, ''), res);
});
