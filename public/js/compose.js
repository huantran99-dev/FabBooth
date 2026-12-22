// Ghép ảnh, khung và sticker thành một dải ảnh hoàn chỉnh.
import { loadSticker } from './stickers.js';

// Màu lấy từ logo EIU.
const NAVY = '#134169', GOLD = '#a68556';

const column = (n, h, top, gap) => Array.from({ length: n }, (_, i) => ({ x: 40, y: top + i * (h + gap), w: 520, h }));

// Đơn vị: 300 điểm = 1 inch. Dải dọc 2x6 inch, tấm vuông vức 4x6 inch.
// text: tâm dòng chữ và bề ngang tối đa. brand: góc trên trái và cỡ của thẻ nhận diện EIU | EIU FabLab.
// marks: góc đặt logo cứng trên từng ảnh, theo thứ tự [EIU, EIU FabLab]; tl, tr, bl, br là trên trái, trên phải, dưới trái, dưới phải.
// plate: nền chân dải, dùng cho khung có hoạ tiết rối.
export const LAYOUTS = {
  strip4: {
    id: 'strip4', name: 'Dải 4 ảnh', note: '5 × 15 cm', w: 600, h: 1800, photos: column(4, 350, 36, 16),
    marks: [['tl', 'tr'], ['br', 'tl'], ['tl', 'br'], ['bl', 'br']], markSize: 1,
    text: { x: 300, y: 1544, room: 480 }, brand: { x: 86, y: 1622, k: 1 }, plate: { x: 40, y: 1500, w: 520, h: 284 },
  },
  strip3: {
    id: 'strip3', name: 'Dải 3 ảnh', note: '5 × 15 cm', w: 600, h: 1800, photos: column(3, 474, 36, 18),
    marks: [['tl', 'tr'], ['br', 'tl'], ['bl', 'tr']], markSize: 1.1,
    text: { x: 300, y: 1549, room: 480 }, brand: { x: 86, y: 1625, k: 1 }, plate: { x: 40, y: 1510, w: 520, h: 274 },
  },
  grid4: {
    id: 'grid4', name: 'Tấm 4 ảnh', note: '10 × 15 cm', w: 1200, h: 1800,
    photos: [[45, 45], [615, 45], [45, 795], [615, 795]].map(([x, y]) => ({ x, y, w: 540, h: 720 })),
    marks: [['tl', 'br'], ['tr', 'bl'], ['tr', 'bl'], ['tl', 'br']], markSize: 1.2,
    text: { x: 945, y: 1630, room: 390 }, brand: { x: 66, y: 1560, k: 1.35 }, plate: { x: 45, y: 1533, w: 1110, h: 248 },
  },
};

const checks = (size, a, b) => (c, w, h) => {
  c.fillStyle = a; c.fillRect(0, 0, w, h);
  c.fillStyle = b;
  for (let y = 0; y * size < h; y++) for (let x = y % 2; x * size < w; x += 2) c.fillRect(x * size, y * size, size, size);
};
const gingham = (size, bg, line) => (c, w, h) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.fillStyle = line; c.globalAlpha = .5;
  for (let x = 0; x < w; x += size * 2) c.fillRect(x, 0, size, h);
  for (let y = 0; y < h; y += size * 2) c.fillRect(0, y, w, size);
  c.globalAlpha = 1;
};
const dots = (gap, r, bg, dot) => (c, w, h) => {
  c.fillStyle = bg; c.fillRect(0, 0, w, h);
  c.fillStyle = dot;
  for (let row = 0, y = 0; y < h + gap; y += gap / 2, row++) {
    for (let x = row % 2 ? gap / 2 : 0; x < w + gap; x += gap) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  }
};
const plain = (color) => (c, w, h) => { c.fillStyle = color; c.fillRect(0, 0, w, h); };
const night = (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#5c5a9c'); g.addColorStop(1, '#b79ad6');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#fff6cf';
  let seed = 11;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < w * h / 4500; i++) {
    const x = rand() * w, y = rand() * h, r = 1.5 + rand() * 4;
    c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  }
};

const confetti = (c, w, h) => {
  c.fillStyle = '#f4f8ff'; c.fillRect(0, 0, w, h);
  const colors = ['#cd2027', '#139b49', '#33459d'];
  for (let row = 0, y = 0; y < h + 40; y += 36, row++) {
    for (let i = 0, x = row % 2 ? 36 : 0; x < w + 40; x += 72, i++) { c.fillStyle = colors[(i + row) % 3]; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }
  }
};
/** Các vạch bo tròn xanh và vàng, lấy ý từ quả cầu trong logo EIU. */
const globeBars = (c, w, h) => {
  c.fillStyle = '#fbf5e9'; c.fillRect(0, 0, w, h);
  const bars = [120, 54, 86, 150, 40, 104];
  for (let row = 0, y = 8; y < h; y += 26, row++) {
    for (let i = row, x = -((row * 67) % 130); x < w; i++) {
      const len = bars[i % bars.length];
      c.fillStyle = (i + row) % 2 ? NAVY : GOLD;
      c.beginPath(); c.roundRect(x, y, len, 14, 7); c.fill();
      x += len + 14;
    }
  }
};
const blueprint = (c, w, h) => {
  c.fillStyle = '#33459d'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#fff';
  for (let i = 0; i * 20 < Math.max(w, h); i++) {
    c.globalAlpha = i % 5 ? .13 : .38;
    c.fillRect(i * 20, 0, 2, h); c.fillRect(0, i * 20, w, 2);
  }
  c.globalAlpha = 1;
};

// decor: hai hình đầu là [sticker, ảnh thứ mấy, vị trí ngang, vị trí dọc theo khung ảnh, bề ngang, góc nghiêng].
// Hình có 'f' đậu ở góc thẻ nhận diện: [sticker, 'f', bề ngang, góc nghiêng].
// ring: màu viền thẻ nhận diện, mặc định theo màu chữ.
export const FRAMES = [
  { id: 'fablab', name: 'EIU FabLab', paint: confetti, ink: NAVY, plate: '#fff', ring: '#139b49', radius: 28, decor: [['robot', 0, .97, .96, 104, 8], ['gear', 'last', .04, .03, 100, 0], ['printer', 'f', 88, 6]] },
  { id: 'eiu', name: 'EIU', paint: globeBars, ink: '#fff', plate: NAVY, ring: GOLD, radius: 28, decor: [['gradcap', 0, .95, .97, 132, 10], ['star', 'last', .04, .03, 92, -10], ['mochi', 'f', 86, 6]] },
  { id: 'maker', name: 'Xưởng chế tạo', paint: blueprint, ink: '#fff', ring: '#ffd45e', radius: 14, decor: [['drone', 0, .92, .97, 142, -8], ['goggles', 'last', .08, .02, 142, -10], ['robot', 'f', 88, 6]] },
  { id: 'milk', name: 'Sữa dâu', paint: dots(64, 9, '#ffd6e0', '#fff'), ink: '#c23a5c', radius: 28, decor: [['strawberry', 0, .98, .98, 92, 14], ['bow', 'last', .04, .02, 130, -14], ['robot', 'f', 88, 8]] },
  { id: 'butter', name: 'Caro bơ', paint: gingham(30, '#fffaf0', '#ffd970'), ink: '#8a5a1c', radius: 18, decor: [['chick', 0, .97, .95, 104, 8], ['daisy', 'last', .03, .04, 92, 0], ['gear', 'f', 86, 0]] },
  { id: 'matcha', name: 'Matcha', paint: gingham(24, '#f6fbef', '#a9d6a0'), ink: '#3f6e45', radius: 28, decor: [['gear', 0, .97, .97, 96, 6], ['tulip', 'last', .03, .06, 78, -12], ['frog', 'f', 92, 0]] },
  { id: 'sky', name: 'Trên mây', paint: dots(110, 14, '#bfe0f6', '#e9f5fd'), ink: '#2f6c99', radius: 40, decor: [['drone', 0, .92, .99, 142, -6], ['rainbow', 'last', .07, .02, 140, -8], ['cloud', 'f', 104, 0]] },
  { id: 'bear', name: 'Tiệm bánh gấu', paint: checks(40, '#f3dcc4', '#ecd0b2'), ink: '#7a4b2c', radius: 34, decor: [['bungeo', 0, .92, .98, 138, -6], ['bear', 'last', .05, .03, 112, -10], ['printer', 'f', 86, 6]] },
  { id: 'cherry', name: 'Cherry', paint: checks(30, '#fff', '#f8596f'), ink: '#fff', plate: '#e0465e', radius: 10, decor: [['cherry', 0, .97, .95, 104, 10], ['bow', 'last', .04, .02, 124, -12], ['robot', 'f', 86, 6]] },
  { id: 'night', name: 'Đêm sao', paint: night, ink: '#fff6cf', ring: '#ffd45e', radius: 28, decor: [['star', 0, .97, .97, 98, 14], ['drone', 'last', .07, .02, 138, -8], ['mochi', 'f', 88, 6]] },
  { id: 'white', name: 'Trắng tinh', paint: plain('#fff'), ink: NAVY, radius: 0, decor: [] },
  { id: 'black', name: 'Đen cổ điển', paint: plain('#1d191b'), ink: '#fff', ring: GOLD, radius: 0, decor: [] },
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
export function twoLines(text) {
  const words = text.trim().split(/\s+/);
  if (text.length <= 14 || words.length < 2) return [text];
  const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')]);
  return cuts.reduce((a, b) => (Math.max(b[0].length, b[1].length) < Math.max(a[0].length, a[1].length) ? b : a));
}

const loadImage = async (src) => { const img = new Image(); img.src = src; await img.decode(); return img; };
const SCHOOL = ['Trường Đại học', 'Quốc tế Miền Đông'];
let brandAssets;
const loadBrand = () => (brandAssets ??= Promise.all([
  loadImage('/brand/eiu.png'), loadImage('/brand/eiu-fablab.png'),
  document.fonts.load('400 20px "Gowun Dodum"', SCHOOL.join()).catch(() => {}),
]).catch((e) => { brandAssets = null; throw e; }));

export const BRAND = { w: 428, h: 144 };
/** Thẻ nhận diện: logo EIU cùng tên trường bên trái, logo EIU FabLab bên phải. Logo luôn nằm trên nền trắng, giữ màu và tỉ lệ gốc. */
export async function drawBrand(c, { x, y, k }, ring) {
  const [eiu, lab] = await loadBrand();
  c.save();
  c.translate(x, y); c.scale(k, k);
  c.imageSmoothingQuality = 'high';
  c.fillStyle = ring; c.beginPath(); c.roundRect(0, 0, BRAND.w, BRAND.h, 46); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.roundRect(7, 7, BRAND.w - 14, BRAND.h - 14, 39); c.fill();
  c.drawImage(eiu, 34, 20, 208, 208 * eiu.height / eiu.width);
  c.fillStyle = NAVY; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.font = '400 20px "Gowun Dodum"';
  SCHOOL.forEach((line, i) => c.fillText(line, 35, 103 + i * 23));
  c.fillStyle = '#d9dfe6'; c.fillRect(264, 26, 2, BRAND.h - 52);
  c.drawImage(lab, 288, 14, 116 * lab.width / lab.height, 116);
  c.restore();
}

const MARKS = [{ w: 128, h: 50, pad: 11 }, { w: 80, h: 92, pad: 7 }];
/** Vị trí các logo cứng trên từng ảnh. */
export const markBoxes = (layout) => layout.photos.flatMap((r, i) => layout.marks[i].map((corner, brand) => {
  const w = MARKS[brand].w * layout.markSize, h = MARKS[brand].h * layout.markSize, gap = 14;
  return { photo: i, brand, corner, w, h, x: corner[1] === 'l' ? r.x + gap : r.x + r.w - gap - w, y: corner[0] === 't' ? r.y + gap : r.y + r.h - gap - h };
}));

/** Lớp nhận diện cố định: thẻ ở chân dải và logo ở góc từng ảnh. Luôn vẽ sau cùng nên sticker của người dùng không che được. */
export async function drawMarks(c, layout, frame) {
  const perched = frame.decor.find((d) => d[1] === 'f');
  const [logos, pal] = await Promise.all([loadBrand(), perched && loadSticker(perched[0])]);
  const { brand } = layout;
  await drawBrand(c, brand, frame.ring ?? frame.ink);
  if (pal) drawCentered(c, pal, brand.x + (BRAND.w + 20) * brand.k, brand.y + 100 * brand.k, perched[2] * brand.k, perched[3]);
  c.imageSmoothingQuality = 'high';
  for (const m of markBoxes(layout)) {
    const img = logos[m.brand], pad = MARKS[m.brand].pad * layout.markSize;
    const k = Math.min((m.w - pad * 2) / img.width, (m.h - pad * 2) / img.height), w = img.width * k, h = img.height * k;
    c.fillStyle = '#fff'; rounded(c, m, 16 * layout.markSize); c.fill();
    c.drawImage(img, m.x + (m.w - w) / 2, m.y + (m.h - h) / 2, w, h);
  }
}

/**
 * @param photos danh sách canvas đã xử lý (ô trống = null)
 * @param stickers [{img, x, y, w, rot, flip}] theo đơn vị của layout
 */
export async function composeStrip({ layout, frame, photos, caption, date, stickers = [], scale = 1, canvas = document.createElement('canvas') }) {
  const decor = await Promise.all(frame.decor.filter((d) => d[1] !== 'f').map(async (d) => [await loadSticker(d[0]), ...d.slice(1)]));
  await Promise.all([
    document.fonts.load('700 100px Dongle', caption || 'a'),
    document.fonts.load('400 30px "Gowun Dodum"', date || '0'),
  ]).catch(() => {});

  canvas.width = Math.round(layout.w * scale);
  canvas.height = Math.round(layout.h * scale);
  const c = canvas.getContext('2d');
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.imageSmoothingQuality = 'high';
  frame.paint(c, layout.w, layout.h);

  layout.photos.forEach((r, i) => {
    c.save();
    rounded(c, r, frame.radius);
    c.clip();
    if (photos[i]) cover(c, photos[i], r);
    else { c.fillStyle = '#fff'; c.globalAlpha = .75; c.fillRect(r.x, r.y, r.w, r.h); }
    c.restore();
  });

  if (frame.plate) {
    c.fillStyle = frame.plate;
    rounded(c, layout.plate, 28);
    c.fill();
  }
  const { text } = layout;
  c.fillStyle = frame.ink;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  const lines = layout.id === 'grid4' ? twoLines(caption) : [caption];
  let size = 98;
  do { c.font = `700 ${size}px Dongle`; size -= 4; } while (size > 36 && lines.some((l) => c.measureText(l).width > text.room));
  const step = size * .72, y = text.y + (date ? 0 : 16);
  lines.forEach((l, i) => c.fillText(l, text.x, y + (i - (lines.length - 1) / 2) * step));
  if (date) {
    c.font = '400 25px "Gowun Dodum"';
    c.fillText(date, text.x, text.y + (layout.id === 'grid4' ? 80 : 53));
  }

  for (const [img, at, ...d] of decor) {
    // Tấm 2x2 thì dời hình trang trí ra mép ngoài thay vì dồn vào giữa.
    const spot = layout.id === 'grid4' ? { 0: 1, last: 2 }[at] : { 0: 0, last: layout.photos.length - 1 }[at];
    const box = layout.photos[spot], [nx, ny, w, rot] = d;
    drawCentered(c, img, box.x + box.w * nx, box.y + box.h * ny, w, rot);
  }
  for (const s of stickers) drawCentered(c, s.img, s.x, s.y, s.w, s.rot, s.flip);
  await drawMarks(c, layout, frame);
  return canvas;
}

export const toBlob = (canvas, type, quality) => new Promise((resolve, reject) => {
  canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Không tạo được ảnh'))), type, quality);
});
