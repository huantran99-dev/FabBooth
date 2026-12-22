import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { setEnvironmentContext } from '@netlify/blobs';
import { BlobsServer } from '@netlify/blobs/server';
import share from '../netlify/functions/share.js';
import photo from '../netlify/functions/photo.js';
import cleanup from '../netlify/functions/cleanup.js';
import { isExpired, newId, photos } from '../lib/netlify-store.js';

const SITE = 'https://fabbooth.example';
const HOUR = 3600_000;
const directory = await mkdtemp(path.join(os.tmpdir(), 'fabbooth-'));
const blobs = new BlobsServer({ directory, token: 'test' });
before(async () => {
  const { port } = await blobs.start();
  const edgeURL = `http://localhost:${port}`;
  setEnvironmentContext({ edgeURL, uncachedEdgeURL: edgeURL, token: 'test', siteID: 'test' });
});
after(async () => { await blobs.stop(); await rm(directory, { recursive: true, force: true }); });

const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 0xff, 0xd9]);
const send = (body, headers) => share(new Request(`${SITE}/api/share`, { method: 'POST', body, headers }));
const open = (p) => photo(new Request(SITE + p));

test('Netlify: gửi ảnh rồi mở lại bằng đường dẫn trong QR', async () => {
  const res = await send(jpg, { Origin: SITE });
  assert.equal(res.status, 201);
  const { url, qr } = await res.json();
  assert.match(url, /^https:\/\/fabbooth\.example\/p\/[\w-]{22}$/);
  assert.match(qr, /^<svg/);
  const { pathname } = new URL(url);
  const page = await open(pathname);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /24 giờ/);
  const file = await open(`${pathname}.jpg?tai=1`);
  assert.match(file.headers.get('content-disposition'), /attachment/);
  assert.deepEqual(Buffer.from(await file.arrayBuffer()), jpg);
});
test('Netlify: từ chối tệp lạ, trang web lạ và ảnh quá lớn', async () => {
  assert.equal((await send('<script>')).status, 415);
  assert.equal((await send(jpg, { Origin: 'https://evil.example' })).status, 403);
  assert.equal((await send(Buffer.alloc(4 * 1024 * 1024 + 1, 0xff))).status, 413);
});
test('Netlify: đường dẫn sai hoặc ảnh không có thì trả về 404', async () => {
  for (const p of ['/p/abc', `/p/${newId()}`, `/p/${newId()}.jpg`, '/p/AAAAAAAAAAAAAAAAAAAAAA', '/p/../x']) assert.equal((await open(p)).status, 404, p);
});
test('Netlify: ảnh quá 24 giờ không mở được và bị xóa, ảnh mới còn', async () => {
  const old = newId(Date.now() - 25 * HOUR), fresh = newId(Date.now() - 23 * HOUR);
  assert.deepEqual([isExpired(old), isExpired(fresh)], [true, false]);
  await photos().set(old, jpg); await photos().set(fresh, jpg);
  assert.equal((await open(`/p/${old}.jpg`)).status, 404);
  await cleanup();
  const keys = (await photos().list()).blobs.map((b) => b.key);
  assert.ok(!keys.includes(old)); assert.ok(keys.includes(fresh));
});
