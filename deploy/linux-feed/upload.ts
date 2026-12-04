import { isHeadlineThumbnail, PUBLIC_FEEDS } from '../../public-assets.ts';
import { MAX_RESPONSE_BYTES } from '../../response.ts';

interface Environment {
  NEWS_FEEDS: { put(key: string, value: ArrayBuffer, options?: {expirationTtl: number}): Promise<void> };
  NEWS_FEED_UPLOAD_TOKEN?: string;
}

const feeds = new Set(PUBLIC_FEEDS);

function authorized(header: string | null, token: string | undefined) {
  if (!header || !token || !/^[a-f0-9]{64}$/.test(token)) return false;
  const expected = `Bearer ${token}`;
  if (header.length !== expected.length) return false;
  let different = 0;
  for (let index = 0; index < expected.length; index++) different |= header.charCodeAt(index) ^ expected.charCodeAt(index);
  return different === 0;
}

export default {
  async fetch(request: Request, env: Environment): Promise<Response> {
    const path = new URL(request.url).pathname.slice(1);
    const thumbnail = isHeadlineThumbnail(path);
    if (request.method !== 'PUT' || (!thumbnail && !feeds.has(path))) return new Response(null, {status: 404});
    if (!authorized(request.headers.get('authorization'), env.NEWS_FEED_UPLOAD_TOKEN))
      return new Response(null, {status: 401});
    const limit = thumbnail ? 128 * 1024 : MAX_RESPONSE_BYTES;
    const size = Number(request.headers.get('content-length'));
    if (!Number.isSafeInteger(size) || size <= 0 || size > limit) return new Response(null, {status: 413});
    try {
      const body = await request.arrayBuffer();
      if (body.byteLength !== size) return new Response(null, {status: 400});
      if (thumbnail) {
        const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', body));
        const hash = Array.from(digest, byte => byte.toString(16).padStart(2, '0')).join('');
        if (!path.endsWith(`/${hash}.webp`)) return new Response(null, {status: 400});
      }
      await env.NEWS_FEEDS.put(path, body, thumbnail ? {expirationTtl: 2_592_000} : undefined);
      return new Response(null, {status: 204});
    } catch {
      return new Response(null, {status: 503});
    }
  },
};
