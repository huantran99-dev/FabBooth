import { initBooth, openBooth, closeBooth } from './booth.js';
import { clearStickers, initDecorate, openDecorate } from './decorate.js';
import { initFinish, openFinish } from './finish.js';
import { HOLD_MS } from './hold.js';
import { LAYOUTS, composeStrip, getFrame } from './compose.js';
import { loadSticker } from './stickers.js';
import { setSound, unlockSound } from './sound.js';
import { $, el, state, toast } from './state.js';

const OPEN = { start: drawHero, booth: () => openBooth(), decorate: openDecorate, finish: openFinish };

async function show(name) {
  if (name !== 'booth') closeBooth();
  document.body.dataset.screen = name;
  document.querySelectorAll('.screen').forEach((s) => { s.hidden = s.id !== `screen-${name}`; });
  scrollTo(0, 0);
  try { await OPEN[name](); } catch (err) {
    console.error(err);
    toast('Có lỗi khi mở màn hình này. Bạn tải lại trang giúp mình nhé.');
  }
}

function newStrip() {
  state.shots = [];
  clearStickers();
  show('start');
}

initBooth({ onDecorate: () => show('decorate') });
initDecorate({ onBack: () => show('booth'), onFinish: () => show('finish') });
initFinish({ onBack: () => show('decorate'), onAgain: newStrip });

$('#setup').onsubmit = (e) => {
  e.preventDefault();
  const data = new FormData(e.target);
  if (state.layoutId !== data.get('layout')) { state.shots = []; clearStickers(); }
  state.layoutId = data.get('layout');
  state.seconds = Number(data.get('seconds'));
  state.series = data.has('series');
  unlockSound();
  show('booth');
};
$('#setup').onchange = (e) => { if (e.target.name === 'layout') drawHero(); };
$('#home').onclick = () => {
  if (state.shots.some(Boolean) && !confirm('Về trang đầu sẽ bỏ các ảnh đang làm. Bạn chắc chứ?')) return;
  newStrip();
};
$('#sound').onclick = (e) => {
  const on = e.currentTarget.ariaPressed !== 'true';
  e.currentTarget.ariaPressed = String(on);
  e.currentTarget.textContent = `Âm thanh: ${on ? 'bật' : 'tắt'}`;
  unlockSound(); setSound(on);
};
addEventListener('beforeunload', (e) => { if (state.shots.some(Boolean)) e.preventDefault(); });

// Dải mẫu ở trang đầu được ghép bằng chính bộ ghép ảnh của booth.
const SCENES = [
  { bg: '#ffe6a3', items: [['mochi', .5, .6, .5], ['goggles', .5, .665, .4]] },
  { bg: '#cfe8f8', items: [['bear', .33, .62, .42], ['cat', .7, .62, .42], ['hearts', .52, .16, .16]] },
  { bg: '#ffd0da', items: [['robot', .3, .56, .36], ['chick', .7, .62, .4]] },
  { bg: '#cfead0', items: [['frog', .32, .64, .4], ['puppy', .7, .62, .42], ['sparkle', .5, .16, .15]] },
];
const GROUP = { bg: '#ffe6a3', items: [['hearts', .5, .1, .2], ['bear', .27, .44, .46], ['cat', .73, .44, .46], ['mochi', .5, .82, .58], ['goggles', .5, .895, .47]] };
let heroNo = 0;
async function drawHero() {
  const mine = ++heroNo;
  const layout = LAYOUTS[$('[name=layout]:checked').value];
  const photos = await Promise.all(layout.photos.map(async (r, i) => {
    const { bg, items } = layout.photos.length === 1 ? GROUP : SCENES[i];
    const canvas = el('canvas', { width: r.w, height: r.h });
    const c = canvas.getContext('2d');
    c.fillStyle = bg; c.fillRect(0, 0, r.w, r.h);
    const unit = Math.min(r.w, r.h * 1.4);
    for (const [id, x, y, w] of items) {
      const img = await loadSticker(id), dw = unit * w, dh = dw * img.height / img.width;
      const ux = r.w / 2 + (x - .5) * unit, uy = r.h / 2 + (y - .5) * unit / 1.4;
      c.drawImage(img, ux - dw / 2, uy - dh / 2, dw, dh);
    }
    return canvas;
  }));
  if (mine !== heroNo) return;
  await composeStrip({ layout, frame: getFrame('fablab'), photos, caption: 'FabBooth', date: '', canvas: $('#hero-strip') });
  $('#hero-strip').className = layout.id;
}

// Render gói Free cho máy chủ ngủ sau 15 phút không có ai truy cập và xóa luôn ảnh QR,
// nên trang đang mở tự gọi máy chủ đều đặn. Mất mạng thì bỏ qua, lần sau gọi lại.
// Trên Netlify không có /healthz (trang không bao giờ ngủ) nên gọi một lần rồi thôi.
const KEEP_AWAKE_MS = 5 * 60_000;
let sleepy = true;
const keepAwake = async () => {
  if (!sleepy) return;
  const res = await fetch('/healthz', { cache: 'no-store' }).catch(() => null);
  if (res?.status === 404) sleepy = false;
};
setInterval(keepAwake, KEEP_AWAKE_MS);
document.addEventListener('visibilitychange', () => { if (!document.hidden) keepAwake(); });

$('#hold-seconds').textContent = HOLD_MS / 1000;
show('start');
