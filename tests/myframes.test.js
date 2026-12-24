import test from 'node:test';
import assert from 'node:assert/strict';
import { FRAMES, PATTERNS } from '../public/js/compose.js';
import { COLORS, FIGURES, MAX_FRAMES, PATTERN_NAMES, STARTERS, clean, create, findMine, luminance, myFrames, remove, toFrame } from '../public/js/myframes.js';
import { STICKERS } from '../public/js/stickers.js';

test('khung bắt đầu là khung trắng, không hoạ tiết', () => {
  for (const s of STARTERS) { const f = toFrame(clean(s)); assert.deepEqual(f.bg, ['#ffffff', '#ffffff']); assert.equal(f.pattern, undefined); }
});
test('khung tự tạo nào cũng có hình mang logo FabLab hoặc EIU ở đủ ba chỗ', () => {
  const branded = new Set(STICKERS.filter((s) => s.mark || s.src).map((s) => s.id)), all = new Set(STICKERS.map((s) => s.id));
  for (const [name, items] of Object.values(FIGURES)) { assert.equal(items.length, 3, name); assert.ok(items.every((i) => all.has(i)) && items.some((i) => branded.has(i)), name); }
});
test('hoạ tiết nào có tên thì có hình vẽ', () => assert.deepEqual(Object.keys(PATTERN_NAMES).filter((k) => k !== 'none').sort(), Object.keys(PATTERNS).sort()));
test('dữ liệu lưu bị hỏng được đưa về mặc định', () => {
  const s = clean({ id: '"><b>', bg: 'red;x', pattern: 'constructor', border: 9, corner: null, title: 'a'.repeat(99), name: 7, figures: '__proto__', titleColor: {} });
  assert.match(s.id, /^mine-/); assert.equal(s.bg, '#ffffff'); assert.equal(s.pattern, 'none'); assert.equal(s.figures, 'logo'); assert.equal(s.title.length, 12); assert.equal(s.name, '7'); assert.equal(s.titleColor, 'rgb');
  assert.ok(toFrame(s)); assert.ok(toFrame(clean(null ?? undefined)));
});
test('chữ luôn đủ tương phản với nền', () => {
  for (const [bg, name] of COLORS) { const a = luminance(bg), b = luminance(toFrame(clean({ bg })).ink); assert.ok((Math.max(a, b) + .05) / (Math.min(a, b) + .05) >= 3, name); }
});
test('tạo, tìm và xóa khung, không trùng mã với khung có sẵn', () => {
  const a = create(STARTERS[0]), b = create(STARTERS[1]);
  assert.notEqual(a.id, b.id); assert.notEqual(a.name, b.name); assert.ok(!FRAMES.some((f) => f.id === a.id)); assert.ok(MAX_FRAMES >= 2);
  remove(a.id); assert.equal(findMine(a.id), undefined); assert.equal(myFrames().length, 1);
});
