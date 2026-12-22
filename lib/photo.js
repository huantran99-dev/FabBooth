// Phần dùng chung cho máy chủ Node (server.js) và Netlify (netlify/functions).
import QRCode from 'qrcode';

// Chỉ cho trang gọi tới chính máy này và nơi chứa mô hình nhận diện tay.
// Nhờ vậy ảnh và số liệu sử dụng không bị thư viện bên thứ ba gửi ra ngoài.
export const CSP = [
  "default-src 'self'",
  "script-src 'self' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "media-src 'self' blob:",
  "connect-src 'self' blob: https://storage.googleapis.com/mediapipe-models/",
  "object-src 'none'", "base-uri 'none'", "frame-ancestors 'none'",
].join('; ');

export const isJpg = (b) => b.length >= 4 && b[0] === 0xff && b[1] === 0xd8;

/** Trang web khác không được gửi ảnh vào đây. */
export const sameHost = (origin, host) => !origin || (URL.canParse(origin) && new URL(origin).host === host);

export const qrSvg = (url) => QRCode.toString(url, {
  type: 'svg', margin: 2, errorCorrectionLevel: 'M', color: { dark: '#0d4069', light: '#ffffff' },
});

export const photoPage = (id, note) => `<!doctype html><html lang="vi"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>Ảnh của bạn | FabBooth, EIU FabLab</title>
<link rel="icon" href="/brand/icon.png">
<link rel="stylesheet" href="/vendor/dongle/700.css"><link rel="stylesheet" href="/vendor/gowun-dodum/400.css">
<link rel="stylesheet" href="/css/share.css">
<main><h1>Ảnh của bạn đây!</h1>
<img src="/p/${id}.jpg" alt="Dải ảnh photobooth của bạn">
<a href="/p/${id}.jpg?tai=1" download="fabbooth.jpg">Tải ảnh về máy</a>
<p>Trên iPhone, bạn có thể nhấn giữ ảnh rồi chọn Lưu vào Ảnh. Trên Android, ảnh nằm trong thư mục Tải xuống (Download). ${note}</p>
<footer><img src="/brand/eiu-fablab.png" alt="EIU FabLab"><p>© 2026 EIU FabLab. Bảo lưu mọi quyền.</p></footer></main></html>`;
