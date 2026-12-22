// Nhận ảnh từ trang chụp, trả về mã QR.
import { isJpg, qrSvg, sameHost } from '../../lib/photo.js';
import { SHARE_HOURS, newId, photos } from '../../lib/netlify-store.js';

const MAX_UPLOAD = 4 * 1024 * 1024; // Netlify chỉ nhận khoảng 4,5 MB mỗi lần gửi
const json = (status, data) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

export default async (req) => {
  const { origin, host } = new URL(req.url);
  if (!sameHost(req.headers.get('origin'), host)) return json(403, { error: 'Nguồn không hợp lệ.' });
  const body = await req.arrayBuffer();
  if (body.byteLength > MAX_UPLOAD) return json(413, { error: 'Ảnh quá lớn.' });
  if (!isJpg(new Uint8Array(body))) return json(415, { error: 'Chỉ nhận ảnh JPG.' });

  const id = newId();
  await photos().set(id, body);
  const url = `${origin}/p/${id}`;
  return json(201, { url, qr: await qrSvg(url), hours: SHARE_HOURS, public: true, temporary: false, reachable: true });
};

export const config = {
  path: '/api/share',
  method: 'POST',
  // Cả sự kiện thường dùng chung một mạng, nên giới hạn đủ rộng: 20 ảnh mỗi phút.
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
