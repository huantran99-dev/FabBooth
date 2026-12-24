import { LAYOUTS } from './compose.js';
import { defaultParams } from './effects.js';
import { Renderer } from './renderer.js';

export const state = {
  layoutId: 'single', seconds: 3, series: false,
  params: defaultParams(),
  shots: [], // {raw: canvas, gain: [r,g,b]}
  frame: 'fablab', caption: 'Hôm nay dễ thương quá', showDate: true,
  stickers: [],
  get layout() { return LAYOUTS[this.layoutId]; },
};

export const $ = (sel, root = document) => root.querySelector(sel);
export const el = (tag, props = {}, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

let toastTimer;
export function toast(message) {
  const t = $('#toast');
  t.textContent = message; t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 4500);
}

export const today = () => new Intl.DateTimeFormat('vi-VN', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

let worker;
/** Bộ xử lý ẩn, dùng cho ảnh đã chụp và hình thu nhỏ của bộ lọc. */
export const workRenderer = () => (worker ??= new Renderer());

export const WHOLE = { x: 0, y: 0, w: 1, h: 1, mirror: false };
/** Áp bộ lọc hiện tại lên ảnh gốc, ghi vào canvas đích. */
export function develop(shot, width, height, target = document.createElement('canvas'), params = state.params) {
  const w = Math.round(width), h = Math.round(height);
  // Lọc và làm nét ở đúng cỡ ảnh gốc rồi mới phóng to, nhờ vậy chi tiết thật không bị nhòe.
  const k = Math.min(1, shot.raw.height / h, shot.raw.width / w);
  const out = workRenderer().render(shot.raw, WHOLE, params, Math.round(w * k), Math.round(h * k), shot.gain, 7);
  target.width = w; target.height = h;
  const c = target.getContext('2d');
  c.imageSmoothingQuality = 'high';
  c.drawImage(out, 0, 0, w, h);
  return target;
}
