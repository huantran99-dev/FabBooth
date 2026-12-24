import test from 'node:test';
import assert from 'node:assert/strict';
import { computeAutoGain } from '../public/js/effects.js';

const flat = (r, g, b, n = 16) => { const d = new Uint8ClampedArray(n * n * 4); for (let i = 0; i < d.length; i += 4) d.set([r, g, b, 255], i); return [d, n, n]; };
const near = (a, b, e = .05) => assert.ok(Math.abs(a - b) <= e, `${a} khác ${b}`);

test('ảnh tối được tăng sáng, ảnh gắt được giảm sáng', () => {
  assert.ok(computeAutoGain(...flat(60, 60, 60))[1] > 1.4);
  assert.ok(computeAutoGain(...flat(225, 225, 225))[1] < .85);
});
test('ảnh đủ sáng gần như giữ nguyên', () => computeAutoGain(...flat(132, 132, 132)).forEach((g) => near(g, 1)));
test('vùng sáng không bị đẩy tới cháy trắng dù cả ảnh hơi tối', () => {
  const [data, w, h] = flat(50, 50, 50);
  for (let i = 0; i < 40; i++) data.set([225, 225, 225, 255], i * 4); // áo trắng, cửa sổ: khoảng 15% ảnh
  const gain = Math.max(...computeAutoGain(data, w, h));
  assert.ok(gain >= 1 && 225 / 255 * gain ** (1 / 2.2) < .97, `hệ số ${gain}`);
});
test('không bao giờ tăng sáng quá mức làm lộ nhiễu', () => assert.ok(Math.max(...computeAutoGain(...flat(20, 20, 20))) <= 2.1));
test('khử ám vàng và ám xanh', () => {
  const warm = computeAutoGain(...flat(150, 132, 114));
  assert.ok(warm[0] < warm[1] && warm[1] < warm[2]);
  const cool = computeAutoGain(...flat(114, 132, 150));
  assert.ok(cool[0] > cool[1] && cool[1] > cool[2]);
});
test('màu đậm không bị nhầm là ám màu', () => {
  const [r, g, b] = computeAutoGain(...flat(200, 90, 60));
  near(r, g); near(g, b);
});
test('khung hình đen không làm nổ hệ số', () => assert.deepEqual(computeAutoGain(...flat(0, 0, 0)), [1, 1, 1]));
