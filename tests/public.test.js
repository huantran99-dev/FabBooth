import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const dir = await mkdtemp(path.join(os.tmpdir(), 'fabbooth-'));
Object.assign(process.env, { SHARE_DIR: dir, PUBLIC_URL: 'https://fabbooth.example/', RATE_LIMIT: '4', SHARE_MB: '1' });
const { createServer } = await import('../server.js');
const server = createServer();
let base;
before(async () => { await new Promise((r) => server.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(async () => { server.closeAllConnections(); server.close(); await rm(dir, { recursive: true, force: true }); });

const jpg = (size = 100) => { const b = Buffer.alloc(size, 1); b[0] = 0xff; b[1] = 0xd8; return b; };
const send = (ip, body = jpg()) => fetch(`${base}/api/share`, { method: 'POST', body, headers: { 'X-Forwarded-For': ip } });

test('có địa chỉ để trang gọi giữ máy chủ thức, không bị lưu đệm', async () => {
  const res = await fetch(`${base}/healthz`);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('cache-control'), 'no-store');
});
test('mã QR dùng địa chỉ công khai', async () => {
  const data = await (await send('1.1.1.1')).json();
  assert.match(data.url, /^https:\/\/fabbooth\.example\/p\/[\w-]{22}$/);
  assert.equal(data.public, true);
});
test('một người gửi quá nhiều thì bị chặn, người khác vẫn gửi được', async () => {
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await send('2.2.2.2')).status);
  assert.deepEqual(codes, [201, 201, 201, 201, 429, 429]);
  assert.equal((await send('3.3.3.3')).status, 201);
});
test('đầy dung lượng thì ảnh cũ nhất bị bỏ, ảnh mới còn', async () => {
  let last;
  for (let i = 0; i < 4; i++) last = await (await send('4.4.4.4', jpg(400_000))).json();
  assert.ok((await readdir(dir)).length <= 3);
  assert.equal((await fetch(base + new URL(last.url).pathname)).status, 200);
});
