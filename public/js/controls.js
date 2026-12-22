// Bảng chọn bộ lọc và các thanh chỉnh, dùng chung cho buồng chụp và bàn trang trí.
import { FILTERS, SLIDERS, defaultParams } from './effects.js';
import { el, state } from './state.js';

export function buildControls(root, onChange) {
  const thumbs = new Map();
  const inputs = new Map();
  const changed = () => { sync(); onChange(); };

  const filters = el('div', { className: 'filters' });
  for (const f of FILTERS) {
    const canvas = el('canvas', { width: 96, height: 96 });
    const b = el('button', { type: 'button', onclick: () => { state.params.filter = f.id; changed(); } }, canvas, el('span', { textContent: f.name }));
    thumbs.set(f.id, { canvas, button: b });
    filters.append(b);
  }

  const slider = (s) => {
    const out = el('output');
    const input = el('input', { type: 'range', min: s.min, max: s.max, oninput: () => { state.params[s.id] = Number(input.value); changed(); } });
    inputs.set(s.id, { input, out, ...s });
    return el('label', { className: 'slider' }, el('span', { textContent: s.name }), out, input);
  };

  const auto = el('input', { type: 'checkbox', onchange: () => { state.params.auto = auto.checked; changed(); } });
  const autoRow = el('label', { className: 'switch' }, auto, el('span', { className: 'track', ariaHidden: 'true' }), el('span', { textContent: 'Tự cân sáng và màu' }));

  root.replaceChildren(el('h2', { textContent: 'Bộ lọc màu' }), filters, slider({ id: 'strength', name: 'Độ đậm bộ lọc', min: 0, max: 100 }));
  for (const group of new Set(SLIDERS.map((s) => s.group))) {
    root.append(el('h2', { textContent: group }));
    if (group === 'Ánh sáng') root.append(autoRow);
    root.append(...SLIDERS.filter((s) => s.group === group).map(slider));
  }
  root.append(el('button', { type: 'button', className: 'link', textContent: 'Đặt lại mặc định', onclick: () => { Object.assign(state.params, defaultParams()); changed(); } }));

  function sync() {
    for (const [id, t] of thumbs) t.button.ariaPressed = String(state.params.filter === id);
    for (const [id, s] of inputs) {
      const v = state.params[id];
      s.input.value = v; s.out.textContent = s.min < 0 && v > 0 ? `+${v}` : v;
      s.input.style.setProperty('--fill', `${((v - s.min) / (s.max - s.min)) * 100}%`);
    }
    auto.checked = state.params.auto;
  }
  sync();
  return { sync, thumbs: [...thumbs].map(([id, t]) => ({ id, canvas: t.canvas })) };
}
