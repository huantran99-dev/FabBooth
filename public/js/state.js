import { LAYOUTS } from './compose.js';
import { defaultParams } from './effects.js';
import { Renderer } from './renderer.js';

export const state = {
  layoutId: 'strip4', seconds: 3, series: false,
  params: defaultParams(),
  shots: [], // {raw: canvas, gain: [r,g,b]}
  frame: 'fablab', caption: '오늘도 귀여워', showDate: true,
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

export const today = () => new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()).replace(/\s/g, '').replace(/\.$/, '');

let worker;
/** Bộ xử lý ẩn, dùng cho ảnh đã chụp và hình thu nhỏ của bộ lọc. */
export const workRenderer = () => (worker ??= new Renderer());

const WHOLE = { x: 0, y: 0, w: 1, h: 1, mirror: false };
/** Áp bộ lọc hiện tại lên ảnh gốc, ghi vào canvas đích. */
export function develop(shot, width, height, target = document.createElement('canvas'), params = state.params) {
  const out = workRenderer().render(shot.raw, WHOLE, params, Math.round(width), Math.round(height), shot.gain, 7);
  target.width = out.width; target.height = out.height;
  target.getContext('2d').drawImage(out, 0, 0);
  return target;
}
