import test from 'node:test';
import assert from 'node:assert/strict';
import { BRAND, FRAMES, LAYOUTS, twoLines } from '../public/js/compose.js';
import { GROUPS, STICKERS } from '../public/js/stickers.js';

const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const layouts = Object.values(LAYOUTS);
const slotBox = ([x, y, s], k = 1) => ({ x: x - s * k / 2, y: y - s * k / 2, w: s * k, h: s * k });

test('ảnh và viền không đè nhau, không tràn khỏi dải', () => {
  for (const l of layouts) {
    const b = l.border, outer = l.photos.map((p) => ({ x: p.x - b, y: p.y - b, w: p.w + b * 2, h: p.h + b * 2 }));
    for (const p of outer) assert.ok(p.x >= 0 && p.x + p.w <= l.w && !outer.some((o) => o !== p && hit(o, p)), l.id);
  }
});
test('thẻ logo nằm gọn trong dải và không đè lên ảnh', () => {
  for (const l of layouts) {
    const card = { x: l.brand.x, y: l.brand.y, w: BRAND.w * l.brand.k, h: BRAND.h * l.brand.k };
    assert.ok(card.x >= 0 && card.x + card.w <= l.w && card.y + card.h <= l.h, l.id);
    assert.ok(!l.photos.some((p) => hit(p, card)), l.id);
  }
});
test('hình FabLab không bị cắt ở mép và chạm vào mọi ảnh', () => {
  for (const l of layouts) {
    const boxes = l.slots.map((s) => slotBox(s));
    for (const b of boxes) assert.ok(b.x >= 0 && b.x + b.w <= l.w, l.id);
    for (const p of l.photos) assert.ok(boxes.some((b) => hit(b, p)), l.id);
  }
});
test('khung nào cũng dùng hình có thật, tối đa ba hình', () => {
  const ids = new Set(STICKERS.map((s) => s.id));
  assert.equal(ids.size, STICKERS.length);
  for (const f of FRAMES) {
    assert.equal(f.items.length, 3);
    for (const id of f.items) if (id) assert.ok(ids.has(id), `${f.id}: ${id}`);
  }
  assert.equal(new Set(FRAMES.map((f) => f.id)).size, FRAMES.length);
});
test('sticker nào cũng thuộc một nhóm có trên bàn trang trí, nhóm nào cũng có sticker', () => {
  const groups = new Set(GROUPS.map((g) => g.id));
  for (const s of STICKERS) assert.ok(groups.has(s.group), s.id);
  for (const g of groups) assert.ok(STICKERS.some((s) => s.group === g), g);
});
test('khung nào cũng có ít nhất một hình mang logo FabLab hoặc EIU', () => {
  const branded = new Set(STICKERS.filter((s) => s.mark || s.src).map((s) => s.id));
  for (const f of FRAMES) assert.ok(f.items.some((id) => branded.has(id)), f.id);
});
test('câu dài được ngắt đôi, câu ngắn giữ nguyên', () => {
  assert.deepEqual(twoLines('Kỷ niệm ngày cưới của mình'), ['Kỷ niệm ngày', 'cưới của mình']);
  assert.deepEqual(twoLines('FabBooth'), ['FabBooth']);
  assert.deepEqual(twoLines(''), ['']);
});
