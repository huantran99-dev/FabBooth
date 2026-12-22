// Trang nhận ảnh khi quét mã QR (/p/mã) và chính tấm ảnh (/p/mã.jpg).
import { CSP, photoPage } from '../../lib/photo.js';
import { SHARE_HOURS, isExpired, photos } from '../../lib/netlify-store.js';

const safe = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' };
const missing = () => new Response('Ảnh này đã hết hạn hoặc không tồn tại.', {
  status: 404, headers: { ...safe, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' },
});

export default async (req) => {
  const url = new URL(req.url);
  const [, id, jpg] = url.pathname.match(/^\/p\/([\w-]{22})(\.jpg)?$/) || [];
  if (!id || isExpired(id)) return missing();

  if (!jpg) {
    if (!await photos().getMetadata(id)) return missing();
    return new Response(photoPage(id, `Ảnh được xóa sau ${SHARE_HOURS} giờ.`), {
      headers: { ...safe, 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Content-Security-Policy': CSP },
    });
  }
  const photo = await photos().get(id, { type: 'arrayBuffer' });
  if (!photo) return missing();
  return new Response(photo, {
    headers: {
      ...safe, 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=3600',
      ...(url.searchParams.has('tai') && { 'Content-Disposition': 'attachment; filename="fabbooth.jpg"' }),
    },
  });
};

export const config = { path: '/p/*', method: 'GET' };
