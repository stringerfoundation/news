import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import uploader from '../deploy/linux-feed/upload.ts';

const token = 'a'.repeat(64);
function upload(path: string, body: string, authorization = `Bearer ${token}`, size = body.length) {
  return new Request(`https://publisher.example/${path}`, {method: 'PUT', body, headers: {
    authorization, 'content-length': String(size),
  }});
}

test('publisher accepts only authorized public feed and content-addressed thumbnail uploads', async () => {
  const writes: [string, string, number | undefined][] = [];
  const env = {NEWS_FEED_UPLOAD_TOKEN: token, NEWS_FEEDS: {async put(key: string, value: ArrayBuffer, options?: {expirationTtl: number}) {
    writes.push([key, new TextDecoder().decode(value), options?.expirationTtl]);
  }}};
  const image = `assets/headline-thumbnails/${createHash('sha256').update('image').digest('hex')}.webp`;
  assert.equal((await uploader.fetch(upload('data/news.json', '{}'), env)).status, 204);
  assert.equal((await uploader.fetch(upload(image, 'image'), env)).status, 204);
  assert.equal((await uploader.fetch(upload(image, 'wrong'), env)).status, 400);
  assert.equal((await uploader.fetch(upload('pt/headlines.json', '{}', 'Bearer ' + 'b'.repeat(64)), env)).status, 401);
  assert.equal((await uploader.fetch(upload('pt/headlines.json', '{}', ''), env)).status, 401);
  assert.equal((await uploader.fetch(upload('pt/headlines.json', '{}', 'Bearer short'), env)).status, 401);
  assert.equal((await uploader.fetch(upload('pt/headlines.json', '{}'), {...env, NEWS_FEED_UPLOAD_TOKEN: 'short'})).status, 401);
  assert.equal((await uploader.fetch(upload('private.csv', 'x'), env)).status, 404);
  assert.equal((await uploader.fetch(new Request('https://publisher.example/data/news.json'), env)).status, 404);
  assert.equal((await uploader.fetch(upload('pt/headlines.json', '{}', undefined, 0), env)).status, 413);
  assert.equal((await uploader.fetch(upload(image, 'image', undefined, 200_000), env)).status, 413);
  assert.equal((await uploader.fetch(upload('pt/headlines.json', '{}', undefined, 1), env)).status, 400);
  const full = {NEWS_FEED_UPLOAD_TOKEN: token, NEWS_FEEDS: {async put() { throw new Error('KV write limit'); }}};
  assert.equal((await uploader.fetch(upload('pt/headlines.json', '{}'), full)).status, 503);
  assert.deepEqual(writes, [['data/news.json', '{}', undefined], [image, 'image', 2_592_000]]);
});
