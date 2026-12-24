// Bảng tự tạo khung trong tab Khung. Mọi thay đổi hiện ngay trên ảnh và tự lưu trên máy.
import { LAYOUTS, PATTERNS, composeStrip } from './compose.js';
import { BORDERS, COLORS, CORNERS, FIGURES, MAX_FRAMES, PATTERN_NAMES, STARTERS, clean, create, findMine, myFrames, remove, store, toFrame } from './myframes.js';
import { $, el, state, toast } from './state.js';

let spec = null, changed, warned = false, before = 'fablab';

const preview = (frame, canvas) => composeStrip({ layout: LAYOUTS.grid4, frame, photos: LAYOUTS.grid4.photos.map(() => null), caption: '', date: '', scale: .2, canvas }).catch(console.error);
const tile = (name, props) => { const canvas = el('canvas', { width: 240, height: 360 }); return { canvas, button: el('button', { type: 'button', ...props }, canvas, el('span', { textContent: name })) }; };

/** onChange được gọi khi khung đang dùng thay đổi. */
export function initFrameMaker(onChange) {
  changed = onChange;
  $('#frame-starters').append(...STARTERS.map((s) => tile(s.name, { className: 'starter', ariaLabel: `Tạo khung mới từ ${s.name}`, onclick: () => start(s) }).button));
  buildMaker();
  drawMine();
}

let startersDrawn = false;
export async function drawStarters() {
  if (startersDrawn) return;
  startersDrawn = true;
  const canvases = document.querySelectorAll('#frame-starters canvas');
  for (const [i, s] of STARTERS.entries()) await preview(toFrame(clean(s)), canvases[i]);
  drawMine();
}

/** Các khung đã lưu, bấm để dùng. Khung đang dùng có thêm nút Sửa và Xóa. */
export async function drawMine() {
  $('#my-section').hidden = !myFrames().length;
  const tiles = myFrames().map((s) => ({ s, ...tile(s.name, { value: s.id, onclick: () => { state.frame = s.id; changed(); } }) }));
  $('#my-list').replaceChildren(...tiles.map((t) => t.button));
  syncMine();
  if (startersDrawn) for (const t of tiles) await preview(toFrame(t.s), t.canvas);
}
export function syncMine() { $('#my-tools').hidden = !findMine(state.frame); }

function start(starter) {
  if (myFrames().length >= MAX_FRAMES) return toast(`Bạn đã lưu ${MAX_FRAMES} khung. Xóa bớt một khung để tạo thêm nhé.`);
  before = state.frame;
  open(create(starter));
}
function open(s) {
  spec = s;
  state.frame = s.id;
  $('#frame-picker').hidden = true;
  $('#frame-maker').hidden = false;
  $('#frame-maker').parentElement.scrollTop = 0;
  syncMaker();
  changed();
}
export function closeMaker() {
  if (!spec) return;
  spec = null;
  $('#frame-maker').hidden = true;
  $('#frame-picker').hidden = false;
  drawMine();
  changed();
  const body = $('#frame-maker').parentElement, at = $('#my-section'); // hiện khung vừa lưu
  if (!at.hidden) body.scrollTop += at.getBoundingClientRect().top - body.getBoundingClientRect().top;
}
function discard() {
  const s = findMine(state.frame);
  if (!s || !confirm(`Xóa khung “${s.name}”?`)) return;
  state.frame = before !== s.id && (findMine(before) || !before.startsWith('mine-')) ? before : 'fablab';
  remove(s.id);
  if (spec) closeMaker(); else { drawMine(); changed(); }
}

const syncs = [];
const syncMaker = () => syncs.forEach((f) => f());
function set(key, value) {
  spec[key] = value;
  if (!store() && !warned) { warned = true; toast('Trình duyệt này không cho lưu khung. Khung vẫn dùng được cho lần chụp này.'); }
  syncMaker();
  changed();
}

function choices(legend, key, options) {
  const inputs = Object.entries(options).map(([value, name]) => el('input', { type: 'radio', name: `mk-${key}`, value, onchange: () => set(key, value), ariaLabel: [name].flat()[0] }));
  syncs.push(() => inputs.forEach((i) => { i.checked = spec[key] === i.value; }));
  return el('fieldset', { className: 'seg' }, el('legend', { textContent: legend }), ...inputs.map((i) => el('label', {}, i, el('span', { textContent: i.ariaLabel }))));
}

function colors(legend, key, { rainbow, when } = {}) {
  const swatch = (value, name, background) => {
    const input = el('input', { type: 'radio', name: `mk-${key}`, value, title: name, ariaLabel: name, onchange: () => set(key, value) });
    input.style.background = background;
    return input;
  };
  const inputs = COLORS.map(([c, name]) => swatch(c, name, c));
  if (rainbow) inputs.unshift(swatch('rgb', 'Nhiều màu FabLab', 'conic-gradient(#cd2027 0 33%, #139b49 0 66%, #33459d 0)'));
  const own = el('input', { type: 'color', title: 'Màu khác', ariaLabel: `${legend}: chọn màu khác`, oninput: () => set(key, own.value) });
  const box = el('fieldset', { className: 'colors' }, el('legend', { textContent: legend }), ...inputs, el('label', { className: 'own' }, own, el('span', { textContent: 'Màu khác' })));
  syncs.push(() => {
    box.hidden = when ? !when(spec) : false;
    inputs.forEach((i) => { i.checked = spec[key] === i.value; });
    const custom = !inputs.some((i) => i.checked);
    own.parentElement.classList.toggle('on', custom);
    if (spec[key] !== 'rgb') own.value = spec[key];
  });
  return box;
}

/** Ô hoạ tiết có hình mẫu nhỏ. */
function patterns() {
  const inputs = [];
  const labels = Object.entries(PATTERN_NAMES).map(([id, name]) => {
    const canvas = el('canvas', { width: 112, height: 112 }), c = canvas.getContext('2d');
    c.scale(.4, .4); c.fillStyle = '#f4f7ff'; c.fillRect(0, 0, 280, 280); c.fillStyle = c.strokeStyle = '#7f92da';
    if (PATTERNS[id]) { c.save(); PATTERNS[id](c, 280, 280); c.restore(); }
    const input = el('input', { type: 'radio', name: 'mk-pattern', value: id, onchange: () => set('pattern', id) });
    inputs.push(input);
    return el('label', {}, input, canvas, el('span', { textContent: name }));
  });
  syncs.push(() => inputs.forEach((i) => { i.checked = spec.pattern === i.value; }));
  return el('fieldset', { className: 'patterns' }, el('legend', { textContent: 'Hoạ tiết nền' }), ...labels);
}

function field(label, key, props) {
  const input = el('input', { autocomplete: 'off', ...props, oninput: () => set(key, input.value) });
  syncs.push(() => { if (document.activeElement !== input) input.value = spec[key]; });
  return el('label', { className: 'field' }, label, input);
}

function buildMaker() {
  $('#frame-maker').append(
    el('div', { className: 'maker-top' }, el('button', { type: 'button', className: 'btn', id: 'maker-done', textContent: 'Lưu khung', onclick: () => { toast(`Đã lưu “${spec.name.trim() || 'Khung của tôi'}” trên máy này.`); closeMaker(); } }), el('button', { type: 'button', className: 'link', textContent: 'Xóa khung', onclick: discard })),
    colors('Màu nền', 'bg'),
    patterns(),
    colors('Màu hoạ tiết', 'patternColor', { when: (s) => s.pattern !== 'none' }),
    choices('Viền ảnh', 'border', BORDERS),
    colors('Màu viền', 'borderColor', { when: (s) => s.border !== 'none' }),
    choices('Góc ảnh', 'corner', CORNERS),
    field('Tiêu đề trên khung', 'title', { maxLength: 12, placeholder: 'Để trống nếu không cần', id: 'maker-title' }),
    colors('Màu tiêu đề', 'titleColor', { rainbow: true, when: (s) => Boolean(s.title.trim()) }),
    choices('Hình FabLab ở góc ảnh', 'figures', FIGURES),
    field('Tên khung', 'name', { maxLength: 20 }),
  );
  $('#my-edit').onclick = () => { const s = findMine(state.frame); if (s) { before = state.frame; open(s); } };
  $('#my-delete').onclick = discard;
}
