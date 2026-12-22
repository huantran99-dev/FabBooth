// Mỗi giờ xóa ảnh đã hết hạn.
import { isExpired, photos } from '../../lib/netlify-store.js';

export default async () => {
  const store = photos();
  const { blobs } = await store.list();
  const old = blobs.filter(({ key }) => isExpired(key));
  // Chia nhỏ để không quá 30 giây; còn sót thì giờ sau xóa tiếp.
  const stop = Date.now() + 20_000;
  while (old.length && Date.now() < stop) await Promise.all(old.splice(0, 20).map(({ key }) => store.delete(key)));
};

export const config = { schedule: '@hourly' };
