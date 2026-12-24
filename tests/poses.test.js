import test from 'node:test';
import assert from 'node:assert/strict';
import { PEOPLE, POSES, posesFor } from '../public/js/poses.js';
import { shuffled } from '../public/js/posecard.js';

test('nhóm nào cũng đủ dáng cho tấm 4 ảnh mà không lặp', () => {
  for (const g of PEOPLE) for (let m = 1; m <= 12; m++) assert.ok(posesFor(g.n, m).length >= 4, `${g.name}, tháng ${m}`);
  assert.ok(POSES.every((p) => PEOPLE.some((g) => g.n === p.people)));
});
test('dáng nào cũng có tên, lời chỉ dẫn và hình vẽ hợp lệ', () => {
  assert.equal(new Set(POSES.map((p) => p.id)).size, POSES.length);
  for (const p of POSES) { assert.ok(p.name && p.tip, p.id); assert.doesNotMatch(p.svg, /NaN|undefined/, p.id); }
});
test('dáng theo mùa chỉ hiện đúng mùa', () => {
  const has = (id, month) => posesFor(1, month).some((p) => p.id === id);
  assert.ok(has('tuan-loc', 12) && !has('tuan-loc', 7));
  assert.ok(has('chuc-tet', 1) && !has('chuc-tet', 7));
});
test('xáo trộn không làm mất hay lặp dáng', () => assert.deepEqual(shuffled([1, 2, 3, 4, 5]).sort(), [1, 2, 3, 4, 5]));
