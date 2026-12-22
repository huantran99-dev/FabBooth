import test from 'node:test';
import assert from 'node:assert/strict';
import { BRAND, FRAMES, LAYOUTS, markBoxes, twoLines } from '../public/js/compose.js';
import { STICKERS } from '../public/js/stickers.js';

const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('thẻ nhận diện nằm gọn trong dải và không đè lên ảnh', () => {
  for (const l of Object.values(LAYOUTS)) {
    const card = { x: l.brand.x, y: l.brand.y, w: BRAND.w * l.brand.k, h: BRAND.h * l.brand.k };
    assert.ok(card.x >= 0 && card.x + card.w <= l.w && card.y + card.h <= l.h, l.id);
    for (const box of [card, l.plate]) assert.ok(!l.photos.some((p) => hit(p, box)), l.id);
  }
});
test('ảnh nào cũng có đủ logo EIU và EIU FabLab, không đè nhau hay đè hình trang trí', () => {
  for (const l of Object.values(LAYOUTS)) {
    const boxes = markBoxes(l), n = l.photos.length;
    // Góc có hình trang trí, kể cả góc của ảnh nằm sát ngay trên hoặc dưới.
    const taken = l.id === 'grid4' ? ['1br', '3tr', '2tl', '0bl'] : ['0br', '1tr', `${n - 1}tl`, `${n - 2}bl`];
    assert.equal(boxes.length, l.photos.length * 2);
    for (const b of boxes) {
      const p = l.photos[b.photo];
      assert.ok(b.x >= p.x && b.y >= p.y && b.x + b.w <= p.x + p.w && b.y + b.h <= p.y + p.h, l.id);
      assert.ok(!taken.includes(b.photo + b.corner), `${l.id} ${b.photo}${b.corner}`);
      assert.ok(!boxes.some((o) => o !== b && hit(o, b)), l.id);
    }
  }
});
test('khung nào cũng dùng sticker có thật', () => {
  const ids = new Set(STICKERS.map((s) => s.id));
  for (const f of FRAMES) for (const [id] of f.decor) assert.ok(ids.has(id), `${f.id}: ${id}`);
  assert.equal(new Set(FRAMES.map((f) => f.id)).size, FRAMES.length);
});
test('câu dài được ngắt đôi, câu ngắn giữ nguyên', () => {
  assert.deepEqual(twoLines('Kỷ niệm ngày cưới của mình'), ['Kỷ niệm ngày', 'cưới của mình']);
  assert.deepEqual(twoLines('FabBooth'), ['FabBooth']);
  assert.deepEqual(twoLines(''), ['']);
});
