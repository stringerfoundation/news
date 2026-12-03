import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { validateEditionFeed } from '../published-feed.ts';
import { sourcesForLocale } from '../edition-sources.ts';
import { EDITIONS } from '../reader-locales.ts';
import { overlayFeed } from '../scripts/overlay-feed.ts';

const french = EDITIONS.find(e => e.locale === 'fr')!;
const sw = EDITIONS.find(e => e.locale === 'sw')!;
const date = '2026-01-01T00:00:00Z';
const story = {title: '<headline>', url: 'https://example.org/story', publishedAt: date, image: null, summary: ''};
const source = {status: 'success', stories: [story], lastSuccessAt: date, attemptedAt: date, error: null};
const feed = {generatedAt: date, sources: {'fr-le-monde': source}};
const image = {version: 1, title: 'Illustration', alt: 'Illustration', creator: 'A', attribution: 'A', license: 'CC0-1.0',
  url: 'https://upload.wikimedia.org/wikipedia/commons/a/a1/img.jpg', filePage: 'https://commons.wikimedia.org/wiki/File:Img.jpg', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/'};

test('validate localized records before exposing publisher headlines', () => {
  for (const invalid of [null, {}, {...feed, generatedAt: 'bad'}, {...feed, sources: null}, {...feed, sources: []},
    {...feed, sources: {unknown: source}}]) assert.throws(() => validateEditionFeed(invalid, 'fr'));
  for (const entry of [null, {...source, status: 'loading'}, {...source, stories: null}, {...source, attemptedAt: 'bad'},
    {...source, lastSuccessAt: 'bad'}, {...source, lastSuccessAt: null}, {...source, status: 'failure', lastSuccessAt: null}])
    assert.throws(() => validateEditionFeed({...feed, sources: {'fr-le-monde': entry}}, 'fr'));
  for (const invalid of [null, {...story, title: ''}, {...story, title: 1}, {...story, url: 'file:///bad'},
    {...story, image: {}}, {...story, summary: 'unlicensed'}, {...story, publishedAt: 'bad'}])
    assert.throws(() => validateEditionFeed({...feed, sources: {'fr-le-monde': {...source, stories: [invalid]}}}, 'fr'));
  assert.throws(() => validateEditionFeed({}, 'en-US'));
  assert.doesNotThrow(() => validateEditionFeed({...feed, sources: {dw: {...source, stories: [{...story, publishedAt: null}]}}}, 'sw'));
});

test('reconcile complete edition packages while retaining the checked reader', async t => {
  const root = await mkdtemp(join(tmpdir(), 'overlay-feed-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  const base = join(root, 'base'), candidate = join(root, 'candidate');
  for (const dir of [base, candidate]) {
    await mkdir(join(dir, 'fr'), {recursive: true});
    await mkdir(join(dir, 'sw'));
    await mkdir(join(dir, 'data'));
  }
  const supply = (dir: string, value: unknown, path = 'fr/headlines.json') => writeFile(join(dir, path), JSON.stringify(value));
  const run = () => overlayFeed(base, candidate, [french]);
  await assert.rejects(run, /No verified edition/);
  await supply(base, feed);
  const original = await readFile(join(base,'fr/headlines.json'),'utf8');
  for (const invalid of [{}, {...feed, generatedAt:'2099-01-01T00:00:00Z'}, {...feed,sources:{}},
    {...feed,thumbnails:{x:{file:'../bad'}}}, {...feed,thumbnails:{x:{file:'assets/headline-thumbnails/'+'a'.repeat(64)+'.webp', suggested:'bad'}}}]) {
    await supply(candidate, invalid); await run();
    assert.equal(await readFile(join(base,'fr/headlines.json'),'utf8'), original);
  }
  const data = Buffer.from('fixture'), hash = createHash('sha256').update(data).digest('hex');
  const file = 'assets/headline-thumbnails/'+hash+'.webp', thumb = {file, image, suggested:true};
  const fresh = {...feed, generatedAt:'2026-01-02T00:00:00Z', thumbnails:{x:thumb,y:thumb,z:null}};
  await mkdir(join(candidate,'assets/headline-thumbnails'),{recursive:true});
  await writeFile(join(candidate,file),'broken'); await supply(candidate,fresh); await run();
  assert.equal(await readFile(join(base,'fr/headlines.json'),'utf8'),original);
  await writeFile(join(candidate,file),data);
  const html = '<script id="atomstr-headlines" type="application/json">{}</script>';
  await writeFile(join(base,'fr/index.html'),html);
  await run();
  assert.deepEqual(JSON.parse(await readFile(join(base,'fr/headlines.json'),'utf8')),fresh);
  assert.deepEqual(await readFile(join(base,file)),data);
  assert.match(await readFile(join(base,'fr/index.html'),'utf8'),/\\u003cheadline>/);
  await supply(candidate,{}); await run();
  assert.deepEqual(await readFile(join(base,file)),data);
  await supply(candidate,feed); await run();
  assert.equal(JSON.parse(await readFile(join(base,'fr/headlines.json'),'utf8')).generatedAt,fresh.generatedAt);
  await writeFile(join(base,'sw/index.html'),html.replace('atomstr','swahili'));
  await supply(candidate,{...feed,sources:{dw:source}},'sw/headlines.json');
  await overlayFeed(base,candidate,[sw]);
  const en = JSON.parse(await readFile('data/news.json','utf8'));
  await supply(candidate,en,'data/news.json');
  await overlayFeed(base,candidate,[EDITIONS[0]]);
  const later = {...feed, generatedAt:'2026-01-03T00:00:00Z', sources:{
    'fr-franceinfo':source, 'fr-le-monde':{...source, stories:[], status:'failure', lastSuccessAt:null, error:'Unavailable'}
  }};
  await supply(base,{...fresh,thumbnails:{[story.url]:thumb}});
  await supply(candidate,later);
  await run();
  const partial = JSON.parse(await readFile(join(base,'fr/headlines.json'),'utf8'));
  assert.equal(partial.sources['fr-le-monde'].lastSuccessAt,date);
  assert.equal(partial.sources['fr-le-monde'].status,'failure');
  assert.equal(partial.thumbnails[story.url].file,file);
  await supply(candidate,{...later,generatedAt:'2026-01-04T00:00:00Z',sources:{'fr-franceinfo':source}});
  await run();
  await supply(candidate,{...later,generatedAt:'2026-01-05T00:00:00Z',sources:{'fr-franceinfo':source,
    'fr-le-monde':{...source, status:'paused',stories:[],lastSuccessAt:null}}});
  await run();
  await supply(candidate,later);
  await run();
  await writeFile(join(candidate,'fr/headlines.json'),' '.repeat(5000001)); await run();
  assert.throws(() => execFileSync(process.execPath,['--import','tsx','scripts/overlay-feed.ts'],{stdio:'pipe'}));
  assert.throws(() => execFileSync(process.execPath,['--import','tsx','scripts/overlay-feed.ts',base],{stdio:'pipe'}));
  for (const edition of EDITIONS.filter(e => e.path && e.path !== 'fr' && e.path !== 'sw')) {
    await mkdir(join(base,edition.path),{recursive:true});
    const id = sourcesForLocale(edition.locale)[0]!.id;
    await supply(base,{...feed,sources:{[id]:source}},edition.path+'/headlines.json');
  }
  await writeFile(join(base,'assets/headline-thumbnails/note.txt'),'ignored');
  execFileSync(process.execPath,['--import','tsx','scripts/overlay-feed.ts',base,candidate],{stdio:'pipe'});
  assert.equal(await readFile(join(base,'assets/headline-thumbnails/note.txt'),'utf8'),'ignored');
});


test('a failed live collection keeps previous headlines and their last success', async t => {
  const root = await mkdtemp(join(tmpdir(), 'overlay-live-feed-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  const base = join(root, 'base');
  const candidate = join(root, 'candidate');
  for (const dir of [base, candidate]) {
    await mkdir(join(dir, 'fr'), {recursive: true});
    await writeFile(join(dir, 'fr/index.html'), '<html></html>');
  }
  await writeFile(join(base, 'fr/headlines.json'), JSON.stringify(feed));
  const failed = {...source, lastSuccessAt: null, stories: [], status: 'failure', error: 'Unavailable'};
  await writeFile(join(candidate, 'fr/headlines.json'), JSON.stringify({...feed, sources: {'fr-le-monde': failed}}));
  await overlayFeed(base, candidate, [french], true);
  const retained = JSON.parse(await readFile(join(base, 'fr/headlines.json'), 'utf8'));
  assert.equal(retained.generatedAt, date);
  assert.equal(retained.sources['fr-le-monde'].lastSuccessAt, date);
  assert.equal(retained.sources['fr-le-monde'].status, 'failure');
  assert.deepEqual(retained.sources['fr-le-monde'].stories, source.stories);
});
