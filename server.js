// FabBooth. © 2026 EIU FabLab. Bảo lưu mọi quyền.
// Máy chủ nhỏ: phục vụ web-app và nhận ảnh để chia sẻ qua mã QR trong mạng Wi-Fi.
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createReadStream } from 'node:fs';
import { mkdir, readdir, stat, unlink, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { exec } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import QRCode from 'qrcode';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 4848;
const SHARE_HOURS = Number(process.env.SHARE_HOURS) || 24;
const SHARE_DIR = process.env.SHARE_DIR || path.join(ROOT, 'shares');
// Có PUBLIC_URL nghĩa là đang chạy trên mạng cho mọi người dùng (Render tự đặt RENDER_EXTERNAL_URL).
const PUBLIC_URL = (process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '').replace(/\/$/, '');
const MAX_UPLOAD = (PUBLIC_URL ? 10 : 30) * 1024 * 1024;
const MAX_STORE = (Number(process.env.SHARE_MB) || (PUBLIC_URL ? 300 : 5000)) * 1024 * 1024;
const RATE_LIMIT = Number(process.env.RATE_LIMIT) || 60; // số ảnh mỗi địa chỉ mạng được gửi trong 10 phút
const RATE_WINDOW = 10 * 60_000;

const MOUNTS = [
  ['/vendor/mediapipe/', path.join(ROOT, 'node_modules/@mediapipe/tasks-vision')],
  ['/vendor/dongle/', path.join(ROOT, 'node_modules/@fontsource/dongle')],
  ['/vendor/gowun-dodum/', path.join(ROOT, 'node_modules/@fontsource/gowun-dodum')],
  ['/', path.join(ROOT, 'public')],
];

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.wasm': 'application/wasm', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.json': 'application/json',
};

// Chỉ cho trang gọi tới chính máy này và nơi chứa mô hình nhận diện tay.
// Nhờ vậy ảnh và số liệu sử dụng không bị thư viện bên thứ ba gửi ra ngoài.
const CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "media-src 'self' blob:",
  "connect-src 'self' https://storage.googleapis.com/mediapipe-models/",
  "object-src 'none'", "base-uri 'none'", "frame-ancestors 'none'",
].join('; ');

/** Chọn địa chỉ mạng nội bộ mà điện thoại cùng Wi-Fi truy cập được. */
export function pickLanAddress(interfaces = os.networkInterfaces()) {
  const virtual = /vethernet|virtual|vmware|vbox|wsl|docker|hyper-v|loopback|tailscale|zerotier|vpn|tun|tap/i;
  const score = (name, ip) => {
    let s = 0;
    if (/^192\.168\./.test(ip)) s += 3;
    else if (/^10\./.test(ip)) s += 2;
    else if (/^172\.(1[6-9]|2\d|3[01])\./.test(ip)) s += 1;
    if (/wi-?fi|wlan|wireless/i.test(name)) s += 4;
    if (virtual.test(name)) s -= 10;
    return s;
  };
  return Object.entries(interfaces)
    .flatMap(([name, list]) => (list || [])
      .filter((a) => a.family === 'IPv4' && !a.internal && !a.address.startsWith('169.254.'))
      .map((a) => ({ ip: a.address, s: score(name, a.address) })))
    .sort((a, b) => b.s - a.s)[0]?.ip ?? null;
}

const isLoopback = (req) => ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);

function send(res, status, body, type = 'text/plain; charset=utf-8', headers = {}) {
  res.writeHead(status, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', ...headers });
  res.end(body);
}
const sendJson = (res, status, obj) => send(res, status, JSON.stringify(obj), TYPES['.json'], { 'Cache-Control': 'no-store' });

async function sendFile(res, file, headers = {}, acceptGzip = false) {
  const type = TYPES[path.extname(file)] || 'application/octet-stream';
  // Bản nén do "npm run build" tạo sẵn cho thư viện nặng.
  if (acceptGzip && await stat(`${file}.gz`).catch(() => null)) {
    file += '.gz';
    headers = { ...headers, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' };
  }
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) return send(res, 404, 'Không tìm thấy');
  res.writeHead(200, {
    'Content-Type': type,
    'Content-Length': info.size, 'X-Content-Type-Options': 'nosniff', ...headers,
  });
  createReadStream(file).on('error', () => res.destroy()).pipe(res);
}

function readBody(req, limit) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(Object.assign(new Error('too large'), { status: 413 })); req.pause(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

async function removeExpired() {
  const limit = Date.now() - SHARE_HOURS * 3600_000;
  for (const name of await readdir(SHARE_DIR).catch(() => [])) {
    if (!/^[\w-]{22}\.jpg$/.test(name)) continue;
    const file = path.join(SHARE_DIR, name);
    const info = await stat(file).catch(() => null);
    if (info && info.mtimeMs < limit) await unlink(file).catch(() => {});
  }
}

/** Giữ tổng dung lượng ảnh dưới mức cho phép, bỏ ảnh cũ nhất trước. */
async function makeRoom(incoming) {
  const files = [];
  for (const name of await readdir(SHARE_DIR).catch(() => [])) {
    if (!/^[\w-]{22}\.jpg$/.test(name)) continue;
    const info = await stat(path.join(SHARE_DIR, name)).catch(() => null);
    if (info) files.push({ name, size: info.size, time: info.mtimeMs });
  }
  let total = incoming + files.reduce((n, x) => n + x.size, 0);
  for (const x of files.sort((a, b) => a.time - b.time)) {
    if (total <= MAX_STORE) break;
    await unlink(path.join(SHARE_DIR, x.name)).catch(() => {});
    total -= x.size;
  }
}

const uploads = new Map();
function tooMany(req) {
  if (!PUBLIC_URL) return false;
  const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress;
  const now = Date.now();
  if (uploads.size > 5000) for (const [k, v] of uploads) if (now - v.start > RATE_WINDOW) uploads.delete(k);
  const seen = uploads.get(ip);
  if (!seen || now - seen.start > RATE_WINDOW) { uploads.set(ip, { start: now, count: 1 }); return false; }
  return ++seen.count > RATE_LIMIT;
}

async function handleShare(req, res, port) {
  // Chỉ máy đang chạy booth được gửi ảnh lên (trừ khi chạy công khai).
  if (!PUBLIC_URL && !isLoopback(req)) return sendJson(res, 403, { error: 'Chỉ máy chụp mới gửi ảnh được.' });
  const origin = req.headers.origin;
  if (origin && (!URL.canParse(origin) || new URL(origin).host !== req.headers.host)) {
    return sendJson(res, 403, { error: 'Nguồn không hợp lệ.' });
  }
  if (tooMany(req)) return sendJson(res, 429, { error: 'Có quá nhiều ảnh gửi từ mạng này. Bạn chờ vài phút rồi thử lại nhé.' });
  const body = await readBody(req, MAX_UPLOAD);
  if (body.length < 4 || body[0] !== 0xff || body[1] !== 0xd8) return sendJson(res, 415, { error: 'Chỉ nhận ảnh JPG.' });

  const lan = pickLanAddress();
  const base = PUBLIC_URL || `http://${lan || 'localhost'}:${port}`;
  const id = randomBytes(16).toString('base64url');
  await mkdir(SHARE_DIR, { recursive: true });
  await makeRoom(body.length);
  await writeFile(path.join(SHARE_DIR, `${id}.jpg`), body);
  const url = `${base}/p/${id}`;
  const qr = await QRCode.toString(url, { type: 'svg', margin: 2, errorCorrectionLevel: 'M', color: { dark: '#0d4069', light: '#ffffff' } });
  sendJson(res, 201, { url, qr, hours: SHARE_HOURS, public: Boolean(PUBLIC_URL), reachable: Boolean(PUBLIC_URL || lan) });
}

const photoPage = (id) => `<!doctype html><html lang="vi"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Ảnh của bạn | FabBooth, EIU FabLab</title>
<link rel="icon" href="/brand/icon.png">
<link rel="stylesheet" href="/vendor/dongle/700.css"><link rel="stylesheet" href="/vendor/gowun-dodum/400.css">
<link rel="stylesheet" href="/css/share.css">
<main><h1>Ảnh của bạn đây!</h1>
<img src="/p/${id}.jpg" alt="Dải ảnh photobooth của bạn">
<a href="/p/${id}.jpg?tai=1" download="fabbooth.jpg">Tải ảnh về máy</a>
<p>Trên iPhone, bạn có thể nhấn giữ ảnh rồi chọn Lưu vào Ảnh. ${PUBLIC_URL ? 'Ảnh chỉ được giữ tạm, bạn tải về ngay nhé.' : `Ảnh được xóa sau ${SHARE_HOURS} giờ.`}</p>
<footer><img src="/brand/eiu-fablab.png" alt="EIU FabLab"><p>© 2026 EIU FabLab. Bảo lưu mọi quyền.</p></footer></main></html>`;

export function createServer() {
  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const pathname = decodeURIComponent(url.pathname);

      if (req.method === 'POST' && pathname === '/api/share') return await handleShare(req, res, server.address().port);
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, 'Không hỗ trợ');

      if (pathname === '/healthz') return send(res, 200, 'ok', undefined, { 'Cache-Control': 'no-store' });

      const photo = pathname.match(/^\/p\/([\w-]{22})(\.jpg)?$/);
      if (photo) {
        const file = path.join(SHARE_DIR, `${photo[1]}.jpg`);
        if (photo[2]) {
          return await sendFile(res, file, {
            'Cache-Control': 'private, max-age=3600',
            ...(url.searchParams.has('tai') && { 'Content-Disposition': 'attachment; filename="fabbooth.jpg"' }),
          });
        }
        const exists = await stat(file).catch(() => null);
        return exists
          ? send(res, 200, photoPage(photo[1]), TYPES['.html'], { 'Content-Security-Policy': CSP, 'Referrer-Policy': 'no-referrer' })
          : send(res, 404, 'Ảnh này đã hết hạn hoặc không tồn tại.');
      }

      const [prefix, dir] = MOUNTS.find(([p]) => pathname.startsWith(p));
      const rel = pathname.slice(prefix.length) || 'index.html';
      const file = path.resolve(dir, rel);
      if (file !== dir && !file.startsWith(dir + path.sep)) return send(res, 403, 'Không được phép');
      await sendFile(res, file, {
        'Cache-Control': prefix === '/' ? 'no-cache' : 'public, max-age=604800',
        ...(file.endsWith('.html') && { 'Content-Security-Policy': CSP, 'Permissions-Policy': 'camera=(self), microphone=()', 'Referrer-Policy': 'no-referrer' }),
      }, prefix !== '/' && /\bgzip\b/.test(req.headers['accept-encoding'] || ''));
    } catch (err) {
      if (res.headersSent) return res.destroy();
      if (err instanceof URIError || err.code === 'ERR_INVALID_URL') return send(res, 400, 'Yêu cầu không hợp lệ');
      if (err.status) return sendJson(res, err.status, { error: 'Ảnh quá lớn.' });
      console.error(err);
      sendJson(res, 500, { error: 'Máy chủ gặp lỗi.' });
    }
  });
  return server;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await removeExpired();
  setInterval(removeExpired, 10 * 60_000).unref();
  const openBrowser = () => {
    if (process.argv.includes('--open') && process.platform === 'win32') exec(`start "" http://localhost:${PORT}`);
  };
  const server = createServer();
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') openBrowser();
    console.error(err.code === 'EADDRINUSE'
      ? `Cổng ${PORT} đang được dùng. FabBooth có thể đã mở sẵn tại http://localhost:${PORT}`
      : err);
    process.exit(1);
  });
  server.listen(PORT, () => {
    if (PUBLIC_URL) return console.log(`FabBooth đang chạy công khai tại ${PUBLIC_URL}`);
    openBrowser();
    const lan = pickLanAddress();
    console.log(`\n  FabBooth đã sẵn sàng (© 2026 EIU FabLab)\n  Mở trên máy này: http://localhost:${PORT}`);
    console.log(lan ? `  Điện thoại quét QR sẽ dùng: http://${lan}:${PORT} (cần cùng Wi-Fi)\n` : '  Chưa có mạng nội bộ, mã QR sẽ chưa dùng được trên điện thoại.\n');
  });
}
