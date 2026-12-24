// Thẻ gợi ý dáng ở buồng chụp: tắt sẵn, ai cần thì bật ở trang đầu hoặc trong buồng. Chọn số người, đổi dáng. Điện thoại có thêm hình nhỏ ở góc khung ngắm.
import { PEOPLE, posesFor } from './poses.js';
import { $, el } from './state.js';

const KEY = 'fabbooth-goi-y-dang';
const saved = () => { try { return localStorage.getItem(KEY) === 'bat'; } catch { return false; } };
const save = (on) => { try { localStorage.setItem(KEY, on ? 'bat' : 'tat'); } catch { /* chế độ riêng tư thì không nhớ */ } };

let people = 1, on = false, at = 0;
/** Mỗi nhóm một thứ tự xáo trộn, đi hết vòng mới lặp lại. */
const queues = new Map();
export function shuffled(list, random = Math.random) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const queue = () => {
  if (!queues.has(people)) queues.set(people, shuffled(posesFor(people, new Date().getMonth() + 1)));
  return queues.get(people);
};

/** Dáng đang gợi ý, hoặc null khi đã tắt. */
export const currentPose = () => (on ? queue()[at % queue().length] : null);
export function nextPose() { if (on) { at++; draw(); } }

function draw() {
  const pose = currentPose();
  document.querySelectorAll('.pose-switch').forEach((s) => { s.checked = on; });
  $('#pose-body').hidden = $('#pose-mini').hidden = !pose;
  document.querySelectorAll('#pose-people button').forEach((b) => { b.ariaPressed = String(Number(b.value) === people); });
  if (!pose) return;
  const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(pose.svg)}`;
  $('#pose-img').src = $('#pose-mini img').src = src;
  $('#pose-name').textContent = pose.name;
  $('#pose-tip').textContent = pose.tip;
  $('#pose-mini').ariaLabel = `Gợi ý dáng ${pose.name}. Bấm để đổi dáng khác`;
}

export function initPoseCard() {
  on = saved();
  document.querySelectorAll('.pose-switch').forEach((s) => { s.onchange = () => { on = s.checked; save(on); draw(); }; });
  $('#pose-people').append(...PEOPLE.map((g) => el('button', { type: 'button', value: g.n, textContent: g.name, onclick: () => { people = g.n; at = 0; draw(); } })));
  $('#pose-next').onclick = $('#pose-mini').onclick = nextPose;
  draw();
}
