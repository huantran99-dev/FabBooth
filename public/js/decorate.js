// Bàn trang trí: khung, sticker, chữ. Sticker là phần tử thật trên trang nên dùng được cả chuột, cảm ứng và bàn phím.
import { FRAMES, LAYOUTS, composeStrip, drawMarks, getFrame } from './compose.js';
import { buildControls } from './controls.js';
import { closeMaker, drawStarters, initFrameMaker, syncMine } from './framemaker.js';
import { findMine, toFrame } from './myframes.js';
import { GROUPS, STICKERS, TEXT_COLORS, TEXT_PRESETS, loadSticker, loadText, svgUrl } from './stickers.js';
import { $, develop, el, state, today, toast } from './state.js';

const history = [];
let controls, selected = null, zoom = 1, nextId = 1, photos = [], textColor = TEXT_COLORS[0];

export const imageFor = (s) => (s.text ? loadText(s.text, s.color) : loadSticker(s.key));

export function initDecorate({ onBack, onFinish }) {
  controls = buildControls($('#photo-controls'), () => schedule(true));
  $('#back-booth').onclick = onBack;
  $('#to-finish').onclick = onFinish;

  $('#tabs').onclick = (e) => {
    const tab = e.target.closest('[data-tab]')?.dataset.tab;
    if (!tab) return;
    document.querySelectorAll('#tabs button').forEach((b) => { b.ariaPressed = String(b.dataset.tab === tab); });
    document.querySelectorAll('[data-body]').forEach((b) => { b.hidden = b.dataset.body !== tab; });
  };

  $('#sticker-list').append(...GROUPS.flatMap((g) => [
    el('h2', { textContent: g.name }),
    el('div', { className: 'stickers' }, ...STICKERS.filter((s) => s.group === g.id).map((s) => el('button', {
      type: 'button', title: s.name, ariaLabel: `Dán ${s.name}`, onclick: () => add({ key: s.id, name: s.name }, s.size ?? (s.group === 'wear' ? 250 : 170)),
    }, el('img', { src: svgUrl(s), alt: '', draggable: false })))),
  ]));

  $('#frame-list').append(...FRAMES.map((f) => {
    const canvas = el('canvas', { width: 240, height: 360 });
    return el('button', { type: 'button', value: f.id, onclick: () => { state.frame = f.id; syncFrames(); schedule(); } }, canvas, el('span', { textContent: f.name }));
  }));

  initFrameMaker(() => { syncFrames(); schedule(); });

  $('#caption').oninput = (e) => { state.caption = e.target.value; schedule(); };
  $('#show-date').onchange = (e) => { state.showDate = e.target.checked; schedule(); };

  $('#text-colors').append(...TEXT_COLORS.map((color, i) => {
    const input = el('input', { type: 'radio', name: 'text-color', checked: i === 0, ariaLabel: `Màu chữ ${i + 1}`, onchange: () => { textColor = color; } });
    input.style.setProperty('--c', color);
    return input;
  }));
  $('#text-form').onsubmit = (e) => {
    e.preventDefault();
    const text = $('#text-input').value.trim();
    if (!text) return $('#text-input').focus();
    addText(text);
    $('#text-input').value = '';
  };
  $('#text-presets').append(...TEXT_PRESETS.map((t) => el('button', { type: 'button', textContent: t, onclick: () => addText(t) })));

  $('#undo').onclick = undo;
  let lastWidth = innerWidth;
  addEventListener('resize', () => { // xoay máy thì canh lại cỡ ảnh, bàn phím ảo bật lên thì không
    if (innerWidth === lastWidth) return;
    lastWidth = innerWidth;
    if (!$('#screen-decorate').hidden) fitZoom();
  });
  $('#zoom-in').onclick = () => setZoom(zoom * 1.25);
  $('#zoom-out').onclick = () => setZoom(zoom / 1.25);
  $('#scroller').addEventListener('pointerdown', (e) => { if (!e.target.closest('.sticker')) select(null); });
  document.addEventListener('keydown', onKey);
}

export async function openDecorate() {
  controls.sync();
  closeMaker();
  syncFrames();
  $('#caption').value = state.caption;
  $('#show-date').checked = state.showDate;
  select(null);
  fitZoom();
  schedule(true);
  await drawStickers();
  drawThumbs();
  drawFrameList();
}

/** Hình mẫu của các khung, vẽ lần lượt khi mở bàn trang trí lần đầu để trang đầu và buồng chụp nhẹ hơn. */
let framesDrawn = false;
async function drawFrameList() {
  drawStarters();
  if (framesDrawn) return;
  framesDrawn = true;
  const { grid4 } = LAYOUTS, canvases = document.querySelectorAll('#frame-list canvas');
  for (const [i, frame] of FRAMES.entries()) {
    await composeStrip({ layout: grid4, frame, photos: grid4.photos.map(() => null), caption: '', date: '', scale: .2, canvas: canvases[i] }).catch(console.error); // thiếu hình thì vẫn chọn khung được
    await new Promise((r) => setTimeout(r));
  }
}

/** Khung đang chọn: khung tự tạo hoặc khung có sẵn. */
const frameNow = () => { const mine = findMine(state.frame); return mine ? toFrame(mine) : getFrame(state.frame); };
function syncFrames() {
  document.querySelectorAll('#frame-list button, #my-list button').forEach((b) => { b.ariaPressed = String(b.value === state.frame); });
  syncMine();
}

/** Hình thu nhỏ bộ lọc lấy từ ảnh đầu tiên đã chụp. */
function drawThumbs() {
  const shot = state.shots[0];
  if (!shot) return;
  const { width: w, height: h } = shot.raw, side = Math.min(w, h);
  const square = el('canvas', { width: 192, height: 192 });
  square.getContext('2d').drawImage(shot.raw, (w - side) / 2, (h - side) / 2, side, side, 0, 0, 192, 192);
  for (const t of controls.thumbs) develop({ raw: square, gain: shot.gain }, 96, 96, t.canvas, { ...state.params, filter: t.id, strength: 100 });
}

// ---- Vẽ dải ảnh nền ----
let pending = false, redevelop = false;
function schedule(photosChanged = false) {
  redevelop ||= photosChanged;
  if (pending) return;
  pending = true;
  requestAnimationFrame(async () => {
    pending = false;
    const scale = state.layout.wide ? 1 : 1.5;
    if (redevelop) { redevelop = false; photos = developAll(scale, photos); }
    await composeStrip({ ...composition(photos), marks: false, scale, canvas: $('#board-canvas') });
    await drawTop();
  });
}
/** Lớp logo cố định nằm trên sticker, để lúc trang trí nhìn giống hệt ảnh tải về. */
let topDrawn = '';
async function drawTop() {
  const key = `${state.layoutId} ${state.frame} ${JSON.stringify(findMine(state.frame) ?? '')}`;
  if (key === topDrawn) return; // kéo thanh chỉnh ảnh thì lớp này không đổi
  topDrawn = key;
  const { layout } = state, base = $('#board-canvas'), next = el('canvas', { width: base.width, height: base.height });
  const c = next.getContext('2d');
  c.scale(base.width / layout.w, base.height / layout.h);
  try { await drawMarks(c, layout, frameNow()); } catch (err) { topDrawn = ''; throw err; }
  if (key !== topDrawn) return; // đã đổi sang khung khác trong lúc vẽ
  const top = $('#board-marks');
  top.width = next.width; top.height = next.height;
  top.getContext('2d').drawImage(next, 0, 0);
}
const developAll = (scale, reuse = []) => state.layout.photos.map((r, i) => (state.shots[i] ? develop(state.shots[i], r.w * scale, r.h * scale, reuse[i]) : null));
const composition = (list) => ({ layout: state.layout, frame: frameNow(), photos: list, caption: state.caption, date: state.showDate ? today() : '' });

/** Bản nét cao để tải về, in và chia sẻ. */
export async function renderFinal() {
  const stickers = await Promise.all(state.stickers.map(async (s) => ({ ...s, img: await imageFor(s) })));
  return composeStrip({ ...composition(developAll(2)), stickers, scale: 2 });
}

// ---- Phóng to, thu nhỏ ----
function setZoom(z) {
  const s = $('#scroller');
  const mid = (s.scrollTop + s.clientHeight / 2) / Math.max(1, s.scrollHeight);
  zoom = Math.min(1.6, Math.max(.16, z));
  $('#board').style.width = `${state.layout.w * zoom}px`;
  $('#board').style.aspectRatio = `${state.layout.w} / ${state.layout.h}`;
  s.scrollTop = mid * s.scrollHeight - s.clientHeight / 2;
}
function fitZoom() {
  const s = $('#scroller'), { w, h } = state.layout;
  // Dải dọc rất hẹp nên ưu tiên đủ rộng để dán sticker, phần còn lại thì cuộn.
  const whole = Math.min((s.clientWidth - 40) / w, (s.clientHeight - 40) / h);
  // Màn hình thấp thì thu ảnh lại để thấy được phần lớn tấm ảnh, nhưng không nhỏ hơn 240px cho dễ dán.
  setZoom(Math.max(whole, Math.min((s.clientWidth - 40) / w, 340 / w, Math.max(whole * 1.5, 240 / w))));
  s.scrollTop = 0;
}

// ---- Sticker ----
const snapshot = () => JSON.stringify(state.stickers);
function remember(before = snapshot()) {
  history.push(before);
  if (history.length > 60) history.shift();
  $('#undo').disabled = false;
}
function undo() {
  if (!history.length) return;
  state.stickers = JSON.parse(history.pop());
  $('#undo').disabled = !history.length;
  if (!state.stickers.some((s) => s.id === selected)) selected = null;
  drawStickers();
}
export function clearStickers() { state.stickers = []; history.length = 0; selected = null; $('#undo').disabled = true; }

const addText = (text) => add({ text, color: textColor, name: `chữ ${text}` }, Math.min(420, 90 + text.length * 34));

async function add(item, width) {
  const s = $('#scroller').getBoundingClientRect(), b = $('#board').getBoundingClientRect();
  const top = Math.max(s.top, b.top), bottom = Math.min(s.bottom, b.bottom);
  const jitter = () => (Math.random() - .5) * 70;
  const sticker = {
    ...item, id: nextId++, w: width * (state.layout.wide ? 1.4 : 1), rot: Math.round((Math.random() - .5) * 12), flip: false,
    x: state.layout.w / 2 + jitter(), y: ((top + bottom) / 2 - b.top) / zoom + jitter(),
  };
  try { await imageFor(sticker); } catch (err) { console.error(err); return toast('Chưa dán được hình này, bạn thử hình khác nhé.'); }
  remember();
  state.stickers.push(sticker);
  await drawStickers();
  select(sticker.id);
}

const nodeOf = (id) => $(`.sticker[data-id="${id}"]`);
function place(s, node = nodeOf(s.id)) {
  if (!node) return;
  const { w, h } = state.layout;
  node.style.left = `${s.x / w * 100}%`;
  node.style.top = `${s.y / h * 100}%`;
  node.style.width = `${s.w / w * 100}%`;
  node.style.transform = `translate(-50%,-50%) rotate(${s.rot}deg)`;
  $('.art', node).style.transform = s.flip ? 'scaleX(-1)' : '';
}

let drawNo = 0;
async function drawStickers() {
  const mine = ++drawNo;
  const list = [...state.stickers];
  const images = await Promise.all(list.map(imageFor));
  if (mine !== drawNo) return;
  $('#layer').replaceChildren(...list.map((s, i) => {
    const art = el('canvas', { className: 'art', width: images[i].width, height: images[i].height });
    art.getContext('2d').drawImage(images[i], 0, 0);
    const tool = (cls, label, text) => el('button', { type: 'button', className: `tool ${cls}`, ariaLabel: label, title: label, textContent: text });
    const node = el('div', { className: 'sticker', tabIndex: 0, role: 'group', ariaLabel: `Sticker ${s.name}. Phím mũi tên để di chuyển, cộng trừ để đổi cỡ, ngoặc vuông để xoay, Delete để xóa.` },
      art, tool('del', 'Xóa', '×'), tool('flip', 'Lật ngang', '⇋'), tool('spin', 'Kéo để xoay và đổi cỡ', '⤡'));
    node.dataset.id = s.id;
    node.onfocus = () => select(s.id);
    node.onpointerdown = (e) => startDrag(e, s, node);
    $('.del', node).onclick = () => removeSticker(s.id);
    $('.flip', node).onclick = () => { remember(); s.flip = !s.flip; place(s); };
    place(s, node);
    node.classList.toggle('on', s.id === selected);
    return node;
  }));
}

function select(id) {
  selected = id;
  document.querySelectorAll('.sticker').forEach((n) => n.classList.toggle('on', Number(n.dataset.id) === id));
}
function removeSticker(id) {
  remember();
  state.stickers = state.stickers.filter((s) => s.id !== id);
  selected = null;
  drawStickers();
}

function startDrag(e, s, node) {
  if (e.button || e.target.closest('.del, .flip')) return;
  e.preventDefault();
  node.focus({ preventScroll: true });
  select(s.id);
  const before = snapshot();
  const from = { ...s, px: e.clientX, py: e.clientY };
  const board = $('#board').getBoundingClientRect();
  const cx = board.left + s.x * zoom, cy = board.top + s.y * zoom;
  const turning = Boolean(e.target.closest('.spin'));
  const dist0 = Math.hypot(from.px - cx, from.py - cy) || 1, ang0 = Math.atan2(from.py - cy, from.px - cx);
  let moved = false;
  node.setPointerCapture(e.pointerId);
  const move = (ev) => {
    if (ev.pointerId !== e.pointerId) return;
    if (!moved && Math.hypot(ev.clientX - from.px, ev.clientY - from.py) < 3) return;
    moved = true;
    if (turning) {
      s.w = clampSize(from.w * Math.hypot(ev.clientX - cx, ev.clientY - cy) / dist0);
      const turn = from.rot + (Math.atan2(ev.clientY - cy, ev.clientX - cx) - ang0) * 180 / Math.PI;
      s.rot = Math.abs(turn % 90) < 3 ? Math.round(turn / 90) * 90 : turn;
    } else {
      s.x = Math.min(state.layout.w, Math.max(0, from.x + (ev.clientX - from.px) / zoom));
      s.y = Math.min(state.layout.h, Math.max(0, from.y + (ev.clientY - from.py) / zoom));
    }
    place(s, node);
  };
  const end = (ev) => {
    if (ev.pointerId !== e.pointerId) return;
    for (const [t, f] of [['pointermove', move], ['pointerup', end], ['pointercancel', end]]) node.removeEventListener(t, f);
    if (moved) remember(before);
  };
  node.addEventListener('pointermove', move);
  node.addEventListener('pointerup', end);
  node.addEventListener('pointercancel', end);
}
const clampSize = (w) => Math.min(state.layout.w * 1.4, Math.max(36, w));

function onKey(e) {
  if (document.body.dataset.screen !== 'decorate' || e.target.matches('input, select, textarea')) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); return undo(); }
  const s = state.stickers.find((x) => x.id === selected);
  if (!s || e.ctrlKey || e.metaKey || e.altKey || !e.target.closest('.sticker')) return;
  const n = e.shiftKey ? 40 : 8;
  const act = {
    ArrowLeft: () => { s.x -= n; }, ArrowRight: () => { s.x += n; }, ArrowUp: () => { s.y -= n; }, ArrowDown: () => { s.y += n; },
    '+': () => { s.w = clampSize(s.w * 1.08); }, '=': () => { s.w = clampSize(s.w * 1.08); }, '-': () => { s.w = clampSize(s.w / 1.08); },
    '[': () => { s.rot -= 5; }, ']': () => { s.rot += 5; },
    Delete: () => removeSticker(s.id), Backspace: () => removeSticker(s.id),
  }[e.key];
  if (!act) return;
  e.preventDefault();
  if (!e.key.startsWith('Del') && e.key !== 'Backspace') remember();
  act();
  s.x = Math.min(state.layout.w, Math.max(0, s.x));
  s.y = Math.min(state.layout.h, Math.max(0, s.y));
  place(s);
}
