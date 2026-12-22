// Kho ảnh QR trên Netlify Blobs. Netlify không tự xóa ảnh cũ,
// nên giờ tạo ảnh nằm ngay trong mã ảnh để biết khi nào hết hạn.
import { randomBytes } from 'node:crypto';
import { getStore } from '@netlify/blobs';

export const SHARE_HOURS = Number(process.env.SHARE_HOURS) || 24;

// "strong": vừa gửi xong là điện thoại quét thấy ảnh ngay.
export const photos = () => getStore({ name: 'photos', consistency: 'strong' });

/** 4 byte giờ tạo và 12 byte ngẫu nhiên, thành 22 ký tự. */
export function newId(now = Date.now()) {
  const id = randomBytes(16);
  id.writeUInt32BE(Math.floor(now / 1000));
  return id.toString('base64url');
}

export const isExpired = (id, now = Date.now()) =>
  Buffer.from(id, 'base64url').readUInt32BE() * 1000 < now - SHARE_HOURS * 3600_000;
