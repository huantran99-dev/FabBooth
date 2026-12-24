// Ghép ảnh, khung và sticker thành một dải ảnh hoàn chỉnh.
import { loadSticker } from './stickers.js';

// Màu lấy từ logo EIU.
const NAVY = '#134169', GOLD = '#a68556';

const column = (h, pitch, n) => Array.from({ length: n }, (_, i) => ({ x: 46, y: 214 + i * pitch, w: 508, h }));

// Đơn vị: 300 điểm = 1 inch. Dải dọc 2x6 inch, tấm lớn 4x6 inch (wide).
// border: bề dày viền quanh ảnh. title: tâm và bề ngang chữ FABLAB. slots: chỗ đứng của các hình FabLab [x, y, cỡ, góc nghiêng],
// luôn gối lên mép ảnh để cắt ảnh ra vẫn còn. bubble: chỗ đặt bong bóng lời thoại. ground: độ cao của mây.
// text: tâm dòng chữ và bề ngang tối đa. brand: góc trên trái và cỡ của thẻ nhận diện EIU | EIU FabLab.
export const LAYOUTS = {
  single: {
    id: 'single', name: 'Tấm 1 ảnh', note: '10 × 15 cm', w: 1200, h: 1800, wide: true, border: 20,
    photos: [{ x: 70, y: 270, w: 1060, h: 1224 }],
    title: { x: 580, y: 128, w: 640 }, slots: [[1066, 226, 230, 6], [122, 868, 236, -6], [1062, 1404, 256, 4]], bubble: [146, 128, 1.35, -7], ground: 1690,
    text: { x: 925, y: 1642, room: 420 }, brand: { x: 60, y: 1562, k: 1.35 },
  },
  strip3: {
    id: 'strip3', name: 'Dải 3 ảnh', note: '5 × 15 cm', w: 600, h: 1800, photos: column(398, 442, 3), border: 14,
    title: { x: 300, y: 104, w: 450 }, slots: [[512, 633, 168, 5], [86, 1075, 170, -5], [516, 1428, 156, 4]], bubble: [494, 1070, 1, 6], ground: 1668,
    text: { x: 300, y: 1553, room: 480 }, brand: { x: 86, y: 1630, k: 1 },
  },
  grid4: {
    id: 'grid4', name: 'Tấm 4 ảnh', note: '10 × 15 cm', w: 1200, h: 1800, wide: true, border: 20,
    photos: [[70, 270], [630, 270], [70, 914], [630, 914]].map(([x, y]) => ({ x, y, w: 500, h: 580 })),
    title: { x: 580, y: 128, w: 640 }, slots: [[1066, 226, 230, 6], [122, 868, 236, -6], [1062, 1404, 256, 4]], bubble: [146, 128, 1.35, -7], ground: 1690,
    text: { x: 925, y: 1642, room: 420 }, brand: { x: 60, y: 1562, k: 1.35 },
  },
};

// ---- Hoạ tiết nền, vẽ chìm bằng màu đang đặt sẵn (khung có sẵn dùng màu trắng) ----
const squares = (c, w, h) => { c.globalAlpha = .5; for (let i = 24; i < Math.max(w, h); i += 60) { c.fillRect(i, 0, 3, h); c.fillRect(0, i, w, 3); } };
const puffs = (c, w, h) => {
  c.globalAlpha = .55;
  for (let i = 0, y = 60; y < h; y += 190, i++) for (let x = i % 2 ? 20 : -140; x < w; x += 320) for (const [dx, dy, r] of [[0, 0, 26], [34, -16, 36], [74, -4, 28], [36, 8, 26]]) { c.beginPath(); c.arc(x + dx + 60, y + dy, r, 0, 7); c.fill(); }
};
/** Đường lượn xếp chồng như các lớp nhựa in 3D. */
const layers = (c, w, h) => {
  c.globalAlpha = .55; c.lineWidth = 5;
  for (let y = 16; y < h + 20; y += 32) { c.beginPath(); for (let x = -10; x <= w + 10; x += 10) c.lineTo(x, y + Math.sin(x / 48) * 9); c.stroke(); }
};
/** Đường mạch điện chạy dọc hai bên. */
const circuit = (c, w, h) => {
  c.globalAlpha = .7; c.lineWidth = 5; c.lineJoin = 'round';
  for (let i = 0, y = 20; y < h; y += 88, i++) for (let x = i % 2 ? -30 : 50; x < w; x += 190) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + 70, y); c.lineTo(x + 104, y + 34); c.lineTo(x + 138, y + 34); c.stroke(); c.beginPath(); c.arc(x + 146, y + 34, 8, 0, 7); c.stroke(); }
};
/** Các vạch bo tròn lấy ý từ quả cầu trong logo EIU. */
const globeBars = (c, w, h) => {
  const bars = [120, 54, 86, 150, 40, 104];
  c.globalAlpha = .22;
  for (let row = 0, y = 8; y < h; y += 34, row++) for (let i = row, x = -((row * 67) % 130); x < w; i++) {
    const len = bars[i % bars.length];
    c.fillStyle = (i + row) % 2 ? NAVY : GOLD;
    c.beginPath(); c.roundRect(x, y, len, 16, 8); c.fill();
    x += len + 18;
  }
};

/** Rải hình đều khắp nền, lệch hàng và xoay mỗi hình một kiểu. */
const scatter = (c, w, h, gap, draw) => {
  for (let row = 0, y = 40; y < h + gap; y += gap * .8, row++) for (let i = 0, x = row % 2 ? 0 : gap / 2; x < w + gap; x += gap, i++) {
    c.save(); c.translate(x + ((row * 37 + i * 53) % 40) - 20, y + ((row * 29 + i * 71) % 36) - 18); c.rotate((row * 2 + i) * .7); draw(row + i, row); c.restore();
  }
};
/** Tuyết rơi: bông tuyết sáu cánh xen với hạt tuyết tròn. */
const snow = (c, w, h) => {
  c.lineCap = 'round'; c.lineWidth = 5; c.globalAlpha = .75;
  scatter(c, w, h, 96, (n) => {
    if (n % 3) { c.beginPath(); c.arc(0, 0, n % 3 === 1 ? 9 : 5, 0, 7); c.fill(); return; }
    for (let a = 0; a < 6; a++) { c.rotate(Math.PI / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 30); c.moveTo(-9, 27); c.lineTo(0, 18); c.lineTo(9, 27); c.stroke(); }
  });
};
/** Hoa năm cánh xen với cánh hoa rơi. */
const blossoms = (petal, light, core) => (c, w, h) => {
  const leaf = (r) => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r * .8, -r * .5, -r * .5, -r * 1.15, 0, -r); c.bezierCurveTo(r * .5, -r * 1.15, r * .8, -r * .5, 0, 0); c.fill(); };
  scatter(c, w, h - 420, 116, (n, row) => { // chừa chỗ cho dòng chữ phía dưới
    c.fillStyle = row % 2 ? petal : light;
    if (n % 2) return leaf(22);
    for (let a = 0; a < 5; a++) { c.rotate(Math.PI * .4); leaf(34); }
    c.fillStyle = core; c.beginPath(); c.arc(0, 0, 7, 0, 7); c.fill();
  });
};

const dots = (c, w, h) => { c.globalAlpha = .8; for (let i = 0, y = 30; y < h + 20; y += 50, i++) for (let x = i % 2 ? 0 : 50; x < w + 20; x += 100) { c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill(); } };
const stripes = (c, w, h) => { c.globalAlpha = .6; for (let x = -h; x < w; x += 84) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + h, 0); c.lineTo(x + h + 42, 0); c.lineTo(x + 42, h); c.fill(); } };
const checks = (c, w, h) => { c.globalAlpha = .38; for (let i = 0; i < Math.max(w, h); i += 100) { c.fillRect(i, 0, 50, h); c.fillRect(0, i, w, 50); } };
/** Rải một hình đơn sắc khắp nền. */
const sprinkle = (gap, shape) => (c, w, h) => { c.globalAlpha = .8; scatter(c, w, h, gap, (n) => { c.scale(n % 2 ? .7 : 1, n % 2 ? .7 : 1); c.beginPath(); shape(c); c.fill(); }); };
const hearts = sprinkle(100, (c) => { c.moveTo(0, 26); c.bezierCurveTo(-42, -4, -24, -34, 0, -14); c.bezierCurveTo(24, -34, 42, -4, 0, 26); });
const stars = sprinkle(100, (c) => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 13 : 29, a = i * Math.PI / 5; c.lineTo(Math.sin(a) * r, -Math.cos(a) * r); } c.closePath(); });
const flowers = sprinkle(110, (c) => { for (let i = 0; i < 5; i++) { const a = i * Math.PI * .4, x = Math.sin(a) * 17, y = -Math.cos(a) * 17; c.moveTo(x + 13, y); c.arc(x, y, 13, 0, 7); } c.moveTo(7, 0); c.arc(0, 0, 7, 0, 7, true); });
/** Các hoạ tiết cho khung tự tạo. */
export const PATTERNS = { dots, checks, stripes, squares, hearts, stars, flowers, snow, layers, circuit };

const RED = ['#ff6a6e', '#cd2027'], GREEN = ['#4fd488', '#139b49'], BLUE = ['#7189ea', '#33459d'], SUN = ['#ffe98f', '#f5b52c'];
const RGB = [RED, GREEN, BLUE];
// bg: màu nền trên và dưới. letters: màu từng chữ FABLAB. items: hình đứng ở ba chỗ trong slots, null là để trống.
export const FRAMES = [
  { id: 'fablab', name: 'Xưởng FabLab', bg: ['#86dccb', '#e4faf5'], pattern: squares, border: '#12b5a5', ink: NAVY, letters: RGB, items: ['drone', 'printer', 'mbot'], bubble: ['CHẾ TẠO THÔI!', '#ffd447', NAVY] },
  { id: 'noel', name: 'Giáng sinh', bg: ['#1f8f58', '#e3f6e8'], pattern: snow, border: '#cd2027', ink: '#a01d26', letters: RGB, items: ['drone-noel', 'printer-noel', 'mbot-noel'], bubble: ['GIÁNG SINH AN LÀNH!', '#ffd447', NAVY] },
  { id: 'noel-dem', name: 'Đêm tuyết', bg: ['#123763', '#d6e8fa'], pattern: snow, border: '#d9a441', ink: NAVY, letters: [SUN, ['#ffffff', '#dfe8f2']], items: ['drone-noel', 'tree', 'robot-noel'], bubble: ['MERRY CHRISTMAS!', '#cd2027', '#fff'] },
  { id: 'tet-dao', name: 'Tết hoa đào', bg: ['#cf2a33', '#ffe6e6'], pattern: blossoms('#ff8fae', '#ffc4d3', '#ffd54a'), border: '#e3a92f', ink: '#a01d26', letters: [SUN, ['#ffffff', '#ffe1e8']], items: ['drone-tet', 'banh-chung', 'robot-tet'], bubble: ['CHÚC MỪNG NĂM MỚI!', '#ffd447', '#a01d26'] },
  { id: 'tet-mai', name: 'Tết hoa mai', bg: ['#ffcf4a', '#fff7dc'], pattern: blossoms('#ffb21f', '#fff3b8', '#e8672a'), border: '#cd2027', ink: '#a01d26', letters: RGB, items: ['drone-tet', 'printer-tet', 'mbot-tet'], bubble: ['TẾT VUI VẺ!', '#cd2027', '#fff'] },
  { id: 'drone', name: 'Drone', bg: ['#74c0f4', '#e4f5ff'], pattern: puffs, border: '#2b78cc', ink: NAVY, letters: RGB, items: ['drone', 'controller', 'droneball'], bubble: ['BAY NÀO!', '#ff6f9c', '#fff'] },
  { id: 'print', name: 'In 3D', bg: ['#ffb3c8', '#fff0f4'], pattern: layers, border: '#ea5580', ink: '#a3264d', letters: RGB, items: ['spool', 'robot', 'printer'], bubble: ['IN 3D NÈ!', '#ffd447', NAVY] },
  { id: 'mbot', name: 'mBot', bg: ['#ffd56b', '#fff6da'], pattern: circuit, border: '#ee981b', ink: '#7a4708', letters: RGB, items: ['board', 'robot', 'mbot'], bubble: ['CHẠY THÔI!', '#33459d', '#fff'] },
  { id: 'eiu', name: 'EIU', bg: ['#fdf8ee', '#f4e8cf'], pattern: globeBars, border: NAVY, ink: NAVY, letters: [SUN, ['#ffffff', '#dfe8f2']], items: ['gradcap', null, 'robot'], bubble: ['EIU XIN CHÀO!', '#f5c451', NAVY] },
  { id: 'white', name: 'Trắng tối giản', bg: ['#fff', '#fff'], ink: NAVY, letters: RGB, items: ['logo', 'logo-eiu', 'logo'], itemScale: .72 },
  { id: 'black', name: 'Đen tối giản', bg: ['#1d191b', '#1d191b'], ink: '#fff', ring: GOLD, letters: RGB, items: ['logo', 'logo-eiu', 'logo'], itemScale: .72 },
];

export const getFrame = (id) => FRAMES.find((f) => f.id === id) ?? FRAMES[0];

function rounded(c, { x, y, w, h }, r) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

function drawCentered(c, img, x, y, w, rot = 0, flip = false) {
  const h = w * img.height / img.width;
  c.save();
  c.translate(x, y);
  c.rotate(rot * Math.PI / 180);
  if (flip) c.scale(-1, 1);
  c.drawImage(img, -w / 2, -h / 2, w, h);
  c.restore();
}

/** Cắt giữa ảnh nguồn cho vừa ô. */
function cover(c, img, r) {
  const iw = img.width, ih = img.height, k = Math.max(r.w / iw, r.h / ih);
  const sw = r.w / k, sh = r.h / k;
  c.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, r.x, r.y, r.w, r.h);
}

/** Câu dài thì ngắt làm hai dòng gần bằng nhau, chỉ ngắt ở dấu cách. */
export function twoLines(text, max = 14) {
  const words = text.trim().split(/\s+/);
  if (text.length <= max || words.length < 2) return [text];
  const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]);
  return cuts.reduce((a, b) => (Math.max(b[0].length, b[1].length) < Math.max(a[0].length, a[1].length) ? b : a));
}

const loadImage = async (src) => { const img = new Image(); img.src = src; await img.decode(); return img; };
let brandAssets;
const loadBrand = () => (brandAssets ??= Promise.all([
  loadImage('/brand/eiu.png'), loadImage('/brand/eiu-fablab.png'),
]).catch((e) => { brandAssets = null; throw e; }));

export const BRAND = { w: 428, h: 144 };
/** Thẻ nhận diện: logo EIU bên trái, logo EIU FabLab bên phải. Logo luôn nằm trên nền trắng, giữ màu và tỉ lệ gốc. */
export async function drawBrand(c, { x, y, k }, ring) {
  const [eiu, lab] = await loadBrand();
  c.save();
  c.translate(x, y); c.scale(k, k);
  c.imageSmoothingQuality = 'high';
  c.fillStyle = ring; c.beginPath(); c.roundRect(0, 0, BRAND.w, BRAND.h, 46); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(7, 7, BRAND.w - 14, BRAND.h - 14, 39); c.fill();
  const w = 212, h = w * eiu.height / eiu.width;
  c.drawImage(eiu, 30, (BRAND.h - h) / 2, w, h);
  c.fillStyle = '#d9dfe6'; c.fillRect(264, 26, 2, BRAND.h - 52);
  c.drawImage(lab, 288, 14, 116 * lab.width / lab.height, 116);
  c.restore();
}

function withShadow(c, size, draw) {
  const k = c.getTransform().a; // bóng đổ không tự co giãn theo khung vẽ
  c.save();
  c.shadowColor = '#0b2f4a59'; c.shadowBlur = size * k; c.shadowOffsetY = size * .45 * k;
  draw();
  c.restore();
}

/** Chữ nổi khối, nhiều màu: FABLAB, hoặc tiêu đề của khung tự tạo. */
function drawTitle(c, { x, y, w }, letters, title) {
  const word = [...title];
  c.save();
  c.font = '700 300px Dongle'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  const sizes = word.map((l) => c.measureText(l).width + 16), total = sizes.reduce((a, b) => a + b);
  const cap = c.measureText('F').actualBoundingBoxAscent;
  const k = w / (Math.max(total, c.measureText('FABLAB').width + 96) + 70); // chữ ngắn thì không phóng to quá cỡ chữ FABLAB
  c.translate(x, y); c.scale(k, k);
  let at = -total / 2;
  const spots = word.map((l, i) => { const cx = at + sizes[i] / 2, t = cx / (total / 2); at += sizes[i]; return { l, cx, cy: cap / 2 + t * t * 26 - 10, rot: t * .1 + (i % 2 ? .025 : -.025) }; });
  const each = (fn) => spots.forEach((s, i) => { c.save(); c.translate(s.cx, s.cy); c.rotate(s.rot); fn(s.l, i); c.restore(); });
  const outline = (color, width, dy) => { c.strokeStyle = color; c.lineWidth = width; each((l) => c.strokeText(l, 0, dy)); };
  withShadow(c, 16 / k * w / 450, () => outline('#fff', 74, 8));
  outline('#fff', 74, 0);
  for (let d = 16; d >= 0; d -= 4) outline(NAVY, 46, d);
  each((l, i) => {
    const [a, b] = letters[i % letters.length], g = c.createLinearGradient(0, -cap, 0, 0);
    g.addColorStop(0, a); g.addColorStop(.75, b);
    c.fillStyle = g; c.strokeStyle = g; c.lineWidth = 12;
    c.strokeText(l, 0, 0); c.fillText(l, 0, 0);
  });
  c.restore();
}

function drawBubble(c, [x, y, k, rot], [text, fill, ink]) {
  c.save();
  c.translate(x, y); c.rotate(rot * Math.PI / 180);
  const lines = twoLines(text, 9);
  c.font = '700 50px Dongle'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const w = Math.max(...lines.map((l) => c.measureText(l).width)) + 40, h = lines.length * 34 + 28;
  const fit = k * Math.min(1, 176 / w); // câu dài thì thu nhỏ để không tràn mép, không che chữ FABLAB
  c.scale(fit, fit);
  const shape = () => { c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, 20); c.moveTo(-18, h / 2 - 4); c.lineTo(-22, h / 2 + 20); c.lineTo(14, h / 2 - 4); c.closePath(); };
  c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.lineWidth = 12;
  withShadow(c, 9, () => { shape(); c.stroke(); });
  c.fillStyle = fill; shape(); c.fill();
  c.fillStyle = ink;
  lines.forEach((l, i) => c.fillText(l, 0, -h / 2 + 41 + i * 34));
  c.restore();
}

function drawGround(c, layout) {
  c.fillStyle = '#fff';
  const y = layout.ground, bumps = [46, 64, 40, 72, 52, 60];
  c.fillRect(0, y + 20, layout.w, layout.h);
  for (let i = 0, x = 0; x < layout.w + 60; i++) { const r = bumps[i % bumps.length]; c.beginPath(); c.arc(x, y + 34, r, 0, 7); c.fill(); x += r * 1.25; }
}

function drawSparkles(c, w, h) {
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  c.fillStyle = '#fff';
  for (let i = 0; i < w / 60; i++) {
    const x = rand() * w, y = rand() * 230, r = 7 + rand() * 9;
    c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill();
  }
}

/** Viền dày quanh ảnh. Kiểu gloss có vệt sáng chéo như kính, solid để trơn, dashed là nét đứt. */
function drawBorder(c, r, b, { border: color, borderStyle = 'gloss', radius = 16 }) {
  const outer = { x: r.x - b, y: r.y - b, w: r.w + b * 2, h: r.h + b * 2 };
  c.save();
  if (borderStyle === 'dashed') {
    rounded(c, { x: r.x - b / 2, y: r.y - b / 2, w: r.w + b, h: r.h + b }, radius + b / 2);
    c.strokeStyle = color; c.lineWidth = b * .45; c.lineCap = 'round'; c.setLineDash([b * 1.3, b * 1.2]); c.stroke(); c.restore();
    return;
  }
  rounded(c, outer, radius && radius + 10); c.fillStyle = color; c.fill();
  if (borderStyle === 'solid') return c.restore();
  c.clip();
  c.fillStyle = '#fff'; c.globalAlpha = .28;
  for (const [at, w] of [[.2, 46], [.34, 16], [.86, 60], [1.06, 18]]) {
    const x = outer.x + outer.w * at;
    c.beginPath(); c.moveTo(x, outer.y); c.lineTo(x + w, outer.y); c.lineTo(x + w - outer.h * .6, outer.y + outer.h); c.lineTo(x - outer.h * .6, outer.y + outer.h); c.fill();
  }
  c.restore();
}

/** Lớp nhận diện cố định: chữ FABLAB, hình FabLab và thẻ logo. Luôn vẽ sau cùng nên sticker của người dùng không che được. */
export async function drawMarks(c, layout, frame) {
  const [items] = await Promise.all([
    Promise.all(frame.items.map((id) => id && loadSticker(id))), loadBrand(),
    document.fonts.load('700 50px Dongle', `FABLAB${frame.title ?? ''}${frame.bubble?.[0] ?? ''}`).catch(() => {}),
  ]);
  c.imageSmoothingQuality = 'high';
  if (frame.title !== '') drawTitle(c, layout.title, frame.letters, frame.title ?? 'FABLAB');
  await drawBrand(c, layout.brand, frame.ring ?? frame.border ?? frame.ink);
  items.forEach((img, i) => {
    if (!img) return;
    const [x, y, size, rot] = layout.slots[i], logo = frame.items[i].startsWith('logo');
    const w = size * (frame.itemScale ?? 1) * Math.min(1, img.width / img.height * (logo ? 1 : 1.08));
    withShadow(c, 9, () => drawCentered(c, img, x, y, w, logo ? 0 : rot));
  });
  if (frame.bubble) drawBubble(c, layout.bubble, frame.bubble);
}

/**
 * @param photos danh sách canvas đã xử lý (ô trống = null)
 * @param stickers [{img, x, y, w, rot, flip}] theo đơn vị của layout
 * @param marks có vẽ lớp nhận diện hay không (bàn trang trí vẽ riêng lớp này)
 */
export async function composeStrip({ layout, frame, photos, caption, date, stickers = [], marks = true, scale = 1, canvas = document.createElement('canvas') }) {
  await Promise.all([
    document.fonts.load('700 100px Dongle', caption || 'a'),
    document.fonts.load('400 30px "Gowun Dodum"', date || '0'),
  ]).catch(() => {});

  canvas.width = Math.round(layout.w * scale);
  canvas.height = Math.round(layout.h * scale);
  const c = canvas.getContext('2d');
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.imageSmoothingQuality = 'high';
  const sky = c.createLinearGradient(0, 0, 0, layout.h);
  frame.bg.forEach((color, i) => sky.addColorStop(i, color));
  c.fillStyle = sky; c.fillRect(0, 0, layout.w, layout.h);
  if (frame.pattern) {
    c.save(); c.fillStyle = c.strokeStyle = frame.patternColor ?? '#fff'; frame.pattern(c, layout.w, layout.h); c.restore();
    if (!frame.plain) { drawGround(c, layout); drawSparkles(c, layout.w, layout.h); }
  }

  layout.photos.forEach((r, i) => {
    if (frame.border) drawBorder(c, r, layout.border, frame);
    c.save();
    rounded(c, r, frame.radius ?? (frame.border ? 16 : 6));
    c.clip();
    c.fillStyle = '#fff'; c.fillRect(r.x, r.y, r.w, r.h);
    if (photos[i]) cover(c, photos[i], r);
    else { c.fillStyle = '#0d406914'; c.fillRect(r.x, r.y, r.w, r.h); }
    c.restore();
  });

  const { text } = layout;
  c.fillStyle = frame.ink;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const lines = layout.wide ? twoLines(caption) : [caption];
  let size = 94;
  do { c.font = `700 ${size}px Dongle`; size -= 4; } while (size > 36 && lines.some((l) => c.measureText(l).width > text.room));
  const step = size * .72, y = text.y + (date ? 0 : 16);
  // Khung tự tạo có hoạ tiết phủ kín nền nên chữ được viền bằng màu nền cho dễ đọc.
  const write = (s, x, at, halo) => {
    if (frame.plain && frame.pattern) { c.strokeStyle = frame.bg[1]; c.lineWidth = halo; c.lineJoin = 'round'; c.strokeText(s, x, at); }
    c.fillText(s, x, at);
  };
  lines.forEach((l, i) => write(l, text.x, y + (i - (lines.length - 1) / 2) * step, 22));
  if (date) {
    c.font = '400 25px "Gowun Dodum"';
    write(date, text.x, text.y + (layout.wide ? 76 : 50), 12);
  }

  for (const s of stickers) drawCentered(c, s.img, s.x, s.y, s.w, s.rot, s.flip);
  if (marks) await drawMarks(c, layout, frame);
  return canvas;
}

export const toBlob = (canvas, type, quality) => new Promise((resolve, reject) => {
  canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Không tạo được ảnh'))), type, quality);
});
