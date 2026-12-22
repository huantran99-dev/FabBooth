// Ghép ảnh, khung và sticker thành một dải ảnh hoàn chỉnh.
import { loadSticker } from './stickers.js';

const column = (n, h, top, gap) => Array.from({ length: n }, (_, i) => ({ x: 40, y: top + i * (h + gap), w: 520, h }));

// Đơn vị: 300 điểm = 1 inch. Dải dọc 2x6 inch, tấm vuông vức 4x6 inch.
export const LAYOUTS = {
  strip4: { id: 'strip4', name: 'Dải 4 ảnh', note: '5 × 15 cm', w: 600, h: 1800, photos: column(4, 372, 44, 18), footer: 1586 },
  strip3: { id: 'strip3', name: 'Dải 3 ảnh', note: '5 × 15 cm', w: 600, h: 1800, photos: column(3, 492, 44, 20), footer: 1560 },
  grid4: {
    id: 'grid4', name: 'Tấm 4 ảnh', note: '10 × 15 cm', w: 1200, h: 1800, footer: 1530,
    photos: [[45, 45], [615, 45], [45, 795], [615, 795]].map(([x, y]) => ({ x, y, w: 540, h: 720 })),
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

// decor: [sticker, ảnh thứ mấy, vị trí ngang, vị trí dọc theo khung ảnh, bề ngang, góc nghiêng]
// 'f' nghĩa là đặt ở phần chân dải.
const confetti = (c, w, h) => {
  c.fillStyle = '#f4f8ff'; c.fillRect(0, 0, w, h);
  const colors = ['#cd2027', '#139b49', '#33459d'];
  for (let row = 0, y = 0; y < h + 40; y += 36, row++) {
    for (let i = 0, x = row % 2 ? 36 : 0; x < w + 40; x += 72, i++) { c.fillStyle = colors[(i + row) % 3]; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }
  }
};
// Logo EIU FabLab nằm ở góc trái chân dải của mọi khung.
const LOGO = ['logo', 'f', .115, .47, 104, 0];

export const FRAMES = [
  { id: 'fablab', name: 'EIU FabLab', paint: confetti, ink: '#0d4069', plate: '#fff', radius: 28, decor: [['robot', 0, .97, .96, 104, 8], ['gear', 'last', .04, .03, 100, 0], ['printer', 'f', .885, .47, 100, 0]] },
  { id: 'milk', name: 'Sữa dâu', paint: dots(64, 9, '#ffd6e0', '#fff'), ink: '#c23a5c', radius: 28, decor: [['strawberry', 0, .98, .98, 92, 14], ['bow', 'last', .04, .02, 130, -14], ['milk', 'f', .9, .5, 88, 10]] },
  { id: 'butter', name: 'Caro bơ', paint: gingham(30, '#fffaf0', '#ffd970'), ink: '#8a5a1c', radius: 18, decor: [['chick', 0, .97, .95, 104, 8], ['daisy', 'last', .03, .04, 92, 0], ['chick', 'f', .9, .5, 100, 0]] },
  { id: 'matcha', name: 'Matcha', paint: gingham(24, '#f6fbef', '#a9d6a0'), ink: '#3f6e45', radius: 28, decor: [['frog', 0, .96, .97, 108, 6], ['tulip', 'last', .03, .06, 78, -12], ['frog', 'f', .9, .5, 104, 0]] },
  { id: 'sky', name: 'Trên mây', paint: dots(110, 14, '#bfe0f6', '#e9f5fd'), ink: '#2f6c99', radius: 40, decor: [['cloud', 0, .92, .99, 140, 0], ['rainbow', 'last', .07, .02, 140, -8], ['star', 'f', .9, .48, 90, 12]] },
  { id: 'bear', name: 'Tiệm bánh gấu', paint: checks(40, '#f3dcc4', '#ecd0b2'), ink: '#7a4b2c', radius: 34, decor: [['bungeo', 0, .92, .98, 138, -6], ['bear', 'last', .05, .03, 112, -10], ['cake', 'f', .9, .48, 92, 6]] },
  { id: 'cherry', name: 'Cherry', paint: checks(30, '#fff', '#f8596f'), ink: '#fff', plate: '#e0465e', radius: 10, decor: [['cherry', 0, .97, .95, 104, 10], ['bow', 'last', .04, .02, 124, -12]] },
  { id: 'night', name: 'Đêm sao', paint: night, ink: '#fff6cf', radius: 28, decor: [['star', 0, .97, .97, 98, 14], ['sparkle', 'last', .04, .04, 104, 0], ['mochi', 'f', .9, .48, 100, 6]] },
  { id: 'white', name: 'Trắng tinh', paint: plain('#fff'), ink: '#3c2c2c', radius: 0, decor: [] },
  { id: 'black', name: 'Đen cổ điển', paint: plain('#1d191b'), ink: '#fff', radius: 0, decor: [] },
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

/**
 * @param photos danh sách canvas đã xử lý (ô trống = null)
 * @param stickers [{img, x, y, w, rot, flip}] theo đơn vị của layout
 */
export async function composeStrip({ layout, frame, photos, caption, date, stickers = [], scale = 1, canvas = document.createElement('canvas') }) {
  const decor = await Promise.all([...frame.decor, LOGO].map(async (d) => [await loadSticker(d[0]), ...d.slice(1)]));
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

  const foot = { x: 0, y: layout.footer, w: layout.w, h: layout.h - layout.footer };
  const mid = foot.y + foot.h / 2;
  const plated = frame.plate;
  if (plated) {
    c.fillStyle = plated;
    rounded(c, { x: 40, y: foot.y + 22, w: layout.w - 80, h: foot.h - 62 }, 24);
    c.fill();
  }
  const big = layout.id === 'grid4' ? 1.35 : 1;
  const room = layout.w - (big > 1 ? 460 : 270);
  c.fillStyle = frame.ink;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  let size = 124;
  do { c.font = `700 ${size}px Dongle`; size -= 4; } while (size > 40 && c.measureText(caption).width > room);
  c.fillText(caption, layout.w / 2, mid - (date ? 26 : 0) - (plated ? 8 : 0));
  if (date) {
    c.font = '400 27px "Gowun Dodum"';
    c.fillText(date, layout.w / 2, mid + 60 - (plated ? 8 : 0));
  }

  for (const [img, at, nx, ny, w, rot] of decor) {
    // Tấm 2x2 thì dời hình trang trí ra mép ngoài thay vì dồn vào giữa.
    const spot = layout.id === 'grid4' ? { 0: 1, last: 2 }[at] : { 0: 0, last: layout.photos.length - 1 }[at];
    const box = at === 'f' ? foot : layout.photos[spot];
    drawCentered(c, img, box.x + box.w * nx, box.y + box.h * ny, at === 'f' ? w * big : w, rot);
  }
  for (const s of stickers) drawCentered(c, s.img, s.x, s.y, s.w, s.rot, s.flip);
  return canvas;
}

export const toBlob = (canvas, type, quality) => new Promise((resolve, reject) => {
  canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Không tạo được ảnh'))), type, quality);
});
