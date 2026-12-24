// Buồng chụp: camera, xem trước có bộ lọc, giơ ngón cái, đếm ngược và chụp.
import { computeAutoGain, NEUTRAL_GAIN } from './effects.js';
import { createThumbDetector } from './gesture.js';
import { HOLD_MS, ThumbHold } from './hold.js';
import { Renderer } from './renderer.js';
import { buildControls } from './controls.js';
import { currentPose, initPoseCard, nextPose } from './posecard.js';
import { sounds } from './sound.js';
import { $, WHOLE, develop, el, state, workRenderer } from './state.js';

const video = el('video', { muted: true, playsInline: true });
const probe = el('canvas', { width: 48, height: 36 }).getContext('2d', { willReadFrequently: true });
const tiny = el('canvas', { width: 128, height: 128 }).getContext('2d'); // khung hình nhỏ cho hình mẫu bộ lọc
const hold = new ThumbHold();
const stacked = matchMedia('(max-width: 820px) and (min-height: 521px), (max-width: 559px)'); // cùng điều kiện với bố cục xếp dọc trong app.css
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let live, controls, stream, detector, detectorState = 'none';
let raf = 0, session = 0, busy = false, target = 0;
let gain = [...NEUTRAL_GAIN], lastFrame = -1, lastGain = 0, frameNo = 0, thumbNo = 0;
let detecting = false, nextDetect = 0; // chỉ nhận diện một khung hình mỗi lúc
let sharp = 1, slow = 0, lastTick = 0; // máy yếu thì giảm cỡ hình xem trước, ảnh chụp vẫn giữ nguyên cỡ

export function initBooth({ onDecorate }) {
  controls = buildControls($('#booth-controls'), refreshSlots);
  initPoseCard();
  $('#shutter').onclick = () => capture();
  $('#to-decorate').onclick = onDecorate;
  $('#camera-retry').onclick = () => openBooth();
  $('#camera-pick select').onchange = (e) => openBooth(e.target.value);
  new ResizeObserver(fitView).observe($('#stage'));
}

const nextEmpty = () => { for (let i = 0; i < state.layout.photos.length; i++) if (!state.shots[i]) return i; return -1; };

/** Vùng cắt giữa khung video theo đúng tỉ lệ ô ảnh. */
function viewport() {
  const { w, h } = state.layout.photos[0];
  const vw = video.videoWidth, vh = video.videoHeight, want = w / h, have = vw / vh;
  const cw = have > want ? want / have : 1, ch = have > want ? 1 : have / want;
  return { x: (1 - cw) / 2, y: (1 - ch) / 2, w: cw, h: ch, mirror: true };
}

function fitView() {
  const { w, h } = state.layout.photos[0];
  const stage = $('#stage');
  // Trên màn hình hẹp, sân khấu cao vừa đủ khung ảnh để không thừa khoảng trống.
  stage.style.height = stacked.matches ? `${Math.min(innerHeight * .62, (stage.clientWidth - 28) * h / w + 56)}px` : '';
  const box = stage.getBoundingClientRect();
  if (!box.width) return;
  // Chừa chỗ cho mái hiên phía trên để không che mất đầu người chụp.
  const roof = 34;
  const availW = box.width - 28, availH = Math.max(120, box.height - 20 - roof);
  const k = Math.min(availW / w, availH / h);
  $('#view').style.width = `${w * k}px`;
  $('#view').style.height = `${h * k}px`;
  $('#view').style.marginTop = `${roof}px`;
  const awning = $('#stage .awning');
  awning.style.setProperty('--vw', `${w * k}px`);
  awning.style.top = `${(box.height - h * k - roof - 20) / 2}px`;
}

const CAMERA_ERRORS = {
  NotAllowedError: 'Trình duyệt đang chặn camera. Bấm biểu tượng camera hoặc ổ khóa cạnh thanh địa chỉ, chọn Cho phép, rồi thử lại.',
  NotFoundError: 'Không tìm thấy camera nào. Cắm webcam vào máy rồi thử lại.',
  NotReadableError: 'Camera đang được ứng dụng khác sử dụng. Đóng Zoom, Zalo hay ứng dụng Camera rồi thử lại.',
};

export async function openBooth(deviceId) {
  closeBooth();
  const mine = ++session;
  busy = false;
  target = nextEmpty();
  hold.reset();
  controls.sync();
  refreshSlots();
  fitView();
  $('#camera-notice').hidden = true;
  setStatus('Đang mở camera…');
  setMood('idle');
  updateButtons();
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new DOMException('', 'InsecureError');
    const media = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { width: { ideal: 2560 }, height: { ideal: 1440 }, frameRate: { ideal: 30 }, resizeMode: 'none', ...(deviceId ? { deviceId: { exact: deviceId } } : { facingMode: 'user' }) },
    });
    if (mine !== session) { media.getTracks().forEach((t) => t.stop()); return; }
    stream = media;
    stream.getVideoTracks()[0].onended = () => { if (mine === session) cameraFailed('Camera vừa bị ngắt. Kiểm tra dây cắm rồi thử lại.'); };
    video.srcObject = stream;
    await video.play();
    live ??= new Renderer($('#live'));
  } catch (err) {
    if (mine !== session) return;
    console.error(err);
    cameraFailed(err.message === 'webgl2-unavailable'
      ? 'Trình duyệt chưa bật tăng tốc đồ họa (WebGL2) nên chưa xử lý ảnh được. Hãy cập nhật Chrome hoặc Edge.'
      : CAMERA_ERRORS[err.name] ?? 'Trình duyệt này không mở được camera. Nếu bạn đang xem trong Zalo hay Facebook, hãy chọn mở bằng Chrome hoặc Safari.');
    return;
  }
  if (mine !== session) return;
  gain = [...NEUTRAL_GAIN]; lastFrame = -1; lastGain = 0; slow = 0; lastTick = 0;
  listCameras();
  updateButtons();
  loop();
  showIdle();
  loadDetector();
}

function cameraFailed(message) {
  closeBooth();
  $('#camera-notice p').textContent = message;
  $('#camera-notice').hidden = false;
  setStatus('Chưa có hình từ camera');
  updateButtons();
}

export function closeBooth() {
  session++;
  cancelAnimationFrame(raf);
  stream?.getTracks().forEach((t) => { t.onended = null; t.stop(); });
  stream = null;
  video.srcObject = null;
  $('#hand-ring').hidden = true;
  $('#count').textContent = '';
}

async function listCameras() {
  const cams = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput');
  const current = stream?.getVideoTracks()[0]?.getSettings().deviceId;
  $('#camera-pick').hidden = cams.length < 2;
  $('#camera-pick select').replaceChildren(...cams.map((c, i) => el('option', { value: c.deviceId, textContent: c.label || `Camera ${i + 1}`, selected: c.deviceId === current })));
}

async function loadDetector() {
  if (detectorState === 'ready' || detectorState === 'loading') return;
  detectorState = 'loading';
  showIdle();
  try { detector = await createThumbDetector(); detectorState = 'ready'; } catch (err) { console.error(err); detectorState = 'failed'; }
  if (stream && !busy) showIdle();
}

function loop() {
  raf = requestAnimationFrame(loop);
  if (video.readyState < 2 || !video.videoWidth || video.currentTime === lastFrame) return;
  lastFrame = video.currentTime;
  const now = performance.now(), view = viewport();
  keepSmooth(now);

  if (now - lastGain > 600) {
    probe.drawImage(video, view.x * video.videoWidth, view.y * video.videoHeight, view.w * video.videoWidth, view.h * video.videoHeight, 0, 0, 48, 36);
    const next = computeAutoGain(probe.getImageData(0, 0, 48, 36).data, 48, 36);
    const ease = lastGain ? .4 : 1;
    gain = gain.map((g, i) => g + (next[i] - g) * ease);
    lastGain = now;
  }

  // Vẽ vừa đủ số điểm ảnh mà màn hình hiển thị được.
  const { w, h } = state.layout.photos[0], shown = $('#view').clientHeight * devicePixelRatio;
  const k = Math.min(1080, Math.max(480, shown)) * sharp / h;
  live.render(video, view, state.params, Math.round(w * k), Math.round(h * k), gain, now);

  // Mỗi lần làm mới một hình mẫu bộ lọc, cả chín hình dùng chung một khung hình nhỏ. Vòng đầu làm nhanh để hiện đủ ngay.
  if (++frameNo % (thumbNo < controls.thumbs.length ? 2 : 8) === 0) {
    const i = thumbNo++ % controls.thumbs.length, t = controls.thumbs[i];
    if (i === 0) {
      const side = Math.min(view.w * video.videoWidth, view.h * video.videoHeight);
      tiny.setTransform(-1, 0, 0, 1, 128, 0);
      tiny.drawImage(video, (video.videoWidth - side) / 2, (video.videoHeight - side) / 2, side, side, 0, 0, 128, 128);
    }
    const out = workRenderer().render(tiny.canvas, WHOLE, { ...state.params, filter: t.id, strength: 100 }, 96, 96, gain, 1);
    t.canvas.getContext('2d').drawImage(out, 0, 0);
  }

  if (detectorState === 'ready' && !detecting && !busy && target >= 0 && now >= nextDetect) findHand(now, view);
}

async function findHand(now, view) {
  const mine = session;
  detecting = true;
  let hand = null;
  try { hand = await detector.detect(video, now); } catch (err) {
    if (mine === session) { console.error(err); detectorState = 'failed'; }
  }
  detecting = false;
  const done = performance.now();
  const rest = Math.max(detector.rest, (done - now) * .3); // máy chậm thì nghỉ lâu hơn
  nextDetect = done + rest;
  hold.graceMs = Math.max(500, (done - now + rest) * 2.2); // nhận diện thưa thì vẫn cho phép hụt một lần
  if (mine === session && !busy && target >= 0) onHand(hand, hold.update(Boolean(hand), done), view);
}

/** Xem trước dưới khoảng 20 hình mỗi giây suốt hai giây thì giảm cỡ hình xem trước một nấc. */
function keepSmooth(now) {
  const gap = now - lastTick;
  lastTick = now;
  if (gap > 1000) return; // vừa mở camera hoặc vừa quay lại trang
  slow = Math.max(0, slow + (gap > 50 ? gap : -gap * 2));
  if (slow > 2000 && sharp > .5) { sharp -= .25; slow = 0; }
}

let shown = '';
function onHand(hand, r, view) {
  const ring = $('#hand-ring');
  const holding = r.state === 'holding' || r.state === 'fired';
  ring.hidden = !holding;
  if (hand && holding) {
    const box = $('#view').getBoundingClientRect();
    const size = Math.min(box.height * .6, Math.max(96, hand.size / view.h * box.height * 1.35));
    ring.style.left = `${(1 - (hand.x - view.x) / view.w) * 100}%`;
    ring.style.top = `${((hand.y - view.y) / view.h) * 100}%`;
    ring.style.width = ring.style.height = `${size}px`;
  }
  $('.bar', ring).style.strokeDashoffset = 100 - r.progress * 100;
  $('b', ring).textContent = Math.max(1, Math.ceil(r.left / 1000));

  const key = `${r.state}${holding ? Math.ceil(r.left / 1000) : ''}`;
  if (key === shown) return;
  shown = key;
  if (r.state === 'holding') { setStatus(`Giữ nguyên nhé, còn ${Math.max(1, Math.ceil(r.left / 1000))} giây`); setMood('thumb'); }
  else if (r.state === 'fired') { sounds.ready(); capture(); }
  else showIdle();
}

function showIdle() {
  if (!stream) return;
  shown = '';
  const total = state.layout.photos.length;
  if (target < 0) { setMood('happy'); return setStatus(state.layout.photos.length === 1 ? 'Xong rồi! Bấm ảnh nhỏ nếu muốn chụp lại.' : 'Đủ ảnh rồi! Bấm vào ảnh nào chưa ưng để chụp lại.'); }
  setMood('idle');
  const name = `ảnh ${target + 1}/${total}`;
  if (detectorState === 'loading') setStatus('Máy đang chuẩn bị nhận diện tay. Bạn có thể bấm nút tròn để chụp ngay.');
  else if (detectorState === 'failed') setStatus('Chưa bật được nhận diện tay (lần đầu cần có mạng). Bấm nút tròn để chụp nhé.');
  else if (hold.state === 'release' && state.shots.some(Boolean)) setStatus(`Hạ tay xuống, rồi giơ ngón cái lần nữa cho ${name}`);
  else setStatus(`Giơ ngón cái và giữ ${HOLD_MS / 1000} giây để chụp ${name}`);
}

async function capture() {
  if (busy || !stream || target < 0 || !video.videoWidth) return;
  const mine = session;
  busy = true;
  $('#hand-ring').hidden = true;
  updateButtons();
  do {
    setMood('happy');
    const pose = currentPose();
    setStatus(`${pose ? `Tạo dáng “${pose.name}”` : 'Tạo dáng'} nào! Ảnh ${target + 1}/${state.layout.photos.length}`);
    for (let n = state.seconds; n > 0; n--) {
      $('#count').replaceChildren(el('span', { textContent: n }));
      sounds.tick();
      await sleep(1000);
      if (mine !== session) return;
    }
    $('#count').textContent = '';
    snap();
    nextPose(); // mỗi ảnh một dáng
    refreshSlots();
    await sleep(900);
    if (mine !== session) return;
  } while (state.series && target >= 0);
  if (target < 0) sounds.done();
  busy = false;
  hold.reset({ needRelease: true });
  updateButtons();
  showIdle();
}

function snap() {
  const v = viewport();
  const w = Math.round(v.w * video.videoWidth), h = Math.round(v.h * video.videoHeight);
  const raw = el('canvas', { width: w, height: h });
  const c = raw.getContext('2d');
  c.translate(w, 0); c.scale(-1, 1);
  c.drawImage(video, v.x * video.videoWidth, v.y * video.videoHeight, w, h, 0, 0, w, h);
  state.shots[target] = { raw, gain: [...gain] };
  target = nextEmpty();
  sounds.shutter();
  const flash = $('#flash');
  flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on');
}

let slotTimer;
function refreshSlots() {
  clearTimeout(slotTimer);
  slotTimer = setTimeout(drawSlots, 60);
}
function drawSlots() {
  const { photos } = state.layout;
  $('#slots').classList.toggle('grid', state.layoutId === 'grid4');
  $('#slots').replaceChildren(...photos.map((r, i) => {
    const shot = state.shots[i];
    const b = el('button', { type: 'button', disabled: busy, ariaLabel: shot ? `Chụp lại ảnh ${i + 1}` : `Chụp ảnh ${i + 1}`, onclick: () => { if (busy) return; target = i; hold.reset(); drawSlots(); updateButtons(); showIdle(); } });
    b.style.aspectRatio = `${r.w} / ${r.h}`;
    b.ariaCurrent = String(i === target);
    if (shot) b.append(develop(shot, 240, 240 * r.h / r.w), el('span', { textContent: i === target ? 'Đang chụp lại' : 'Chụp lại' }));
    else b.append(el('b', { textContent: i + 1 }));
    return el('li', {}, b);
  }));
}

function updateButtons() {
  const done = nextEmpty() < 0;
  $('#shutter').disabled = busy || !stream || target < 0;
  $('#shutter').hidden = target < 0;
  $('#to-decorate').hidden = !done;
  $('#to-decorate').disabled = busy;
  document.querySelectorAll('#slots button').forEach((b) => { b.disabled = busy; });
}
const setStatus = (text) => { if ($('#status').textContent !== text) $('#status').textContent = text; };
const setMood = (mood) => { $('#mascot').dataset.mood = mood; };
