import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readdir, rm } from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const dir = await mkdtemp(path.join(os.tmpdir(), 'fabbooth-'));
process.env.SHARE_DIR = dir;
const { createServer, pickLanAddress } = await import('../server.js');
const server = createServer();
let base;
before(async () => { await new Promise((r) => server.listen(0, '127.0.0.1', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(async () => { server.closeAllConnections(); server.close(); await rm(dir, { recursive: true, force: true }); });

const jpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 0xff, 0xd9]);
const raw = (p) => new Promise((resolve) => http.get({ port: server.address().port, host: '127.0.0.1', path: p }, (r) => { r.resume(); resolve(r.statusCode); }));

test('gửi ảnh rồi mở lại bằng đường dẫn trong QR', async () => {
  const res = await fetch(`${base}/api/share`, { method: 'POST', body: jpg });
  assert.equal(res.status, 201);
  const { url, qr } = await res.json();
  assert.match(qr, /^<svg/);
  const { pathname } = new URL(url);
  assert.equal((await fetch(base + pathname)).status, 200);
  const photo = await fetch(`${base}${pathname}.jpg?tai=1`);
  assert.match(photo.headers.get('content-disposition'), /attachment/);
  assert.deepEqual(Buffer.from(await photo.arrayBuffer()), jpg);
});
test('từ chối tệp không phải JPG và trang web lạ', async () => {
  const count = (await readdir(dir)).length;
  assert.equal((await fetch(`${base}/api/share`, { method: 'POST', body: '<script>' })).status, 415);
  assert.equal((await fetch(`${base}/api/share`, { method: 'POST', body: jpg, headers: { Origin: 'https://evil.example' } })).status, 403);
  assert.equal((await readdir(dir)).length, count);
});
test('từ chối ảnh quá lớn', async () => {
  const status = await fetch(`${base}/api/share`, { method: 'POST', body: Buffer.alloc(31 * 1024 * 1024, 0xff) }).then((r) => r.status, () => 413);
  assert.equal(status, 413);
});
test('không đọc được tệp ngoài thư mục công khai', async () => {
  for (const p of ['/..%2fserver.js', '/..%5cserver.js', '/vendor/dongle/..%2f..%2f..%2fserver.js', '/%zz']) assert.ok([400, 403, 404].includes(await raw(p)), p);
});
test('ảnh không tồn tại trả về 404', async () => assert.equal(await raw('/p/AAAAAAAAAAAAAAAAAAAAAA'), 404));
test('chọn địa chỉ Wi-Fi thay vì mạng ảo', () => {
  const a = (address) => [{ family: 'IPv4', internal: false, address }];
  assert.equal(pickLanAddress({ 'vEthernet (WSL)': a('172.20.0.1'), 'VMware Network': a('192.168.56.1'), 'Wi-Fi': a('192.168.1.20') }), '192.168.1.20');
  assert.equal(pickLanAddress({}), null);
});
test('luồng nhận diện tay cũng bị giới hạn nơi được gọi tới', async () => {
  const res = await fetch(`${base}/js/hand-worker.js`);
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-security-policy') ?? '', /connect-src 'self'/);
  await res.text();
});
