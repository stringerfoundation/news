import { foundationPath, foundationLanguages as languages } from './routes.ts';
import { parse, parseFragment, serialize, type DefaultTreeAdapterTypes as Tree } from 'parse5';
import ar from './messages/ar.json' with { type: 'json' };
import es from './messages/es.json' with { type: 'json' };
import fr from './messages/fr.json' with { type: 'json' };
import ru from './messages/ru.json' with { type: 'json' };
import zh from './messages/zh.json' with { type: 'json' };

const dictionaries: Record<string, Readonly<Record<string, string>>> = { ar, es, fr, ru, zh, en: {} };
const htmlAttributes = new Set(['alt', 'title', 'placeholder', 'aria-label']);
const displayFields = new Set(['content', 'placeholder', 'inputLabel', 'successMessage', 'required', 'email', 'alt', 'altText', 'metaTitle', 'metaDescription']);

export async function foundationResponse(request: Request, response: Response, saved: string) {
  const page = new URL(request.url);
  if (!foundationPath.test(page.pathname) || !['GET', 'HEAD'].includes(request.method) ||
      response.status !== 200 || !response.headers.get('content-type')?.includes('text/html')) return response;
  const choice = page.searchParams.get('lang') ?? '';
  const locale = Object.hasOwn(languages, choice) ? choice : Object.hasOwn(languages, saved) ? saved : 'en';
  const dictionary = dictionaries[locale]!;
  const translate = (text: string) => {
    const key = text.trim();
    return Object.hasOwn(dictionary, key) ? text.replace(key, () => dictionary[key]!) : text;
  };

  function localLink(href: string) {
    if (!href.startsWith('/') && !href.startsWith('https://stringerjournalism.org/')) return href;
    const url = new URL(href, 'https://stringerjournalism.org');
    if (url.origin !== 'https://stringerjournalism.org') return href;
    if (url.pathname === '/') url.pathname = `/${locale}/`;
    else if (foundationPath.test(url.pathname)) url.searchParams.set('lang', locale);
    else return href;
    return url.pathname + url.search + url.hash;
  }

  // Astro hydrates the original forms and page sections. Only change display fields
  // in its serialized props, preserving form names, field IDs, endpoints and values.
  function localizeProps(value: unknown): void {
    if (!value || typeof value !== 'object') return;
    for (const [field, tuple] of Object.entries(value as Record<string, unknown>)) {
      if (!Array.isArray(tuple)) continue;
      const raw: unknown = tuple[1];
      if (typeof raw === 'string') {
        if (field === 'content' && raw.startsWith('<')) {
          const fragment = parseFragment(raw);
          visit(fragment);
          tuple[1] = serialize(fragment);
        } else if (displayFields.has(field) || (field === 'name' && 'slug' in value)) tuple[1] = translate(raw);
        else if (field === 'href') tuple[1] = localLink(raw);
      } else localizeProps(raw);
    }
  }

  function visit(parent: Tree.ParentNode) {
    for (const node of parent.childNodes) {
      if (node.nodeName === '#text' && 'value' in node) node.value = translate(node.value);
      if (!('tagName' in node) || ['script', 'style', 'textarea'].includes(node.tagName)) continue;
      for (const attr of node.attrs) {
        if (htmlAttributes.has(attr.name) || (node.tagName === 'meta' && attr.name === 'content')) attr.value = translate(attr.value);
        if (node.tagName === 'a' && attr.name === 'href') attr.value = localLink(attr.value);
        if (node.tagName === 'astro-island' && attr.name === 'props') {
          const props: unknown = JSON.parse(attr.value);
          localizeProps(props);
          attr.value = JSON.stringify(props);
        }
      }
      if (node.tagName === 'html') {
        node.attrs = node.attrs.filter(attr => !['lang', 'dir'].includes(attr.name));
        node.attrs.push({name: 'lang', value: locale}, {name: 'dir', value: locale === 'ar' ? 'rtl' : 'ltr'});
      }
      visit(node);
    }
  }

  const headers = new Headers(response.headers);
  for (const h of ['content-length', 'content-encoding', 'etag', 'last-modified']) headers.delete(h);
  headers.set('content-language', locale);
  headers.set('cache-control', 'private, no-store');
  if (Object.hasOwn(languages, choice) && request.method === 'GET') {
    headers.append('set-cookie', `stringer_edition=${locale === 'en' ? 'en-US' : locale}; Path=/; Max-Age=31536000; Secure; HttpOnly; SameSite=Lax`);
  }
  if (request.method === 'HEAD') return new Response(null, {headers});
  const doc = parse(await response.text());
  if (locale !== 'en') visit(doc);
  const html = doc.childNodes.find(node => 'tagName' in node && node.tagName === 'html') as Tree.Element;
  const body = html.childNodes.find(node => 'tagName' in node && node.tagName === 'body') as Tree.Element;
  const menu = parseFragment('<nav dir="ltr" style="display:flex;flex-wrap:wrap;justify-content:center;gap:1em;padding:1em;background:white;color:black"></nav>');
  const nav = menu.childNodes[0] as Tree.Element;
  nav.attrs.push({name: 'aria-label', value: translate('Language')});
  for (const [lang, label] of Object.entries(languages)) {
    const url = new URL(page);
    url.searchParams.set('lang', lang);
    const link = parseFragment('<a></a>').childNodes[0] as Tree.Element;
    link.attrs.push({name: 'href', value: url.pathname + url.search}, {name: 'lang', value: lang}, {name: 'hreflang', value: lang});
    if (lang === locale) link.attrs.push({name: 'aria-current', value: 'page'});
    link.childNodes.push({nodeName: '#text', value: label, parentNode: link});
    nav.childNodes.push(link);
  }
  body.childNodes.push(nav);
  return new Response(serialize(doc), {headers});
}
