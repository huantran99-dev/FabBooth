import test from 'node:test';
import assert from 'node:assert/strict';
import { ThumbHold } from '../public/js/hold.js';

const run = (h, from, to, seen, step = 100) => {
  let r;
  for (let t = from; t <= to; t += step) { r = h.update(typeof seen === 'function' ? seen(t) : seen, t); if (r.state === 'fired') return { ...r, at: t }; }
  return r;
};

test('giữ đủ 3 giây thì báo sẵn sàng', () => {
  const r = run(new ThumbHold(), 0, 8000, true);
  assert.equal(r.state, 'fired');
  assert.equal(r.at, 3000);
});
test('hạ tay sớm thì tính lại từ đầu', () => {
  const h = new ThumbHold();
  run(h, 0, 2500, true);
  assert.equal(run(h, 2600, 3500, false).state, 'idle');
  assert.equal(run(h, 3600, 9000, true).at, 6600);
});
test('nhận diện hụt trong chốc lát không làm mất tiến trình', () => {
  const r = run(new ThumbHold(), 0, 8000, (t) => t % 1000 > 300);
  assert.equal(r.state, 'fired');
  assert.ok(r.at <= 3600);
});
test('không báo sẵn sàng khi ngón cái vừa biến mất', () => {
  const h = new ThumbHold();
  run(h, 0, 2900, true);
  assert.notEqual(h.update(false, 3000).state, 'fired');
});
test('sau khi chụp phải hạ tay rồi mới tính lần mới', () => {
  const h = new ThumbHold();
  run(h, 0, 5000, true);
  assert.equal(run(h, 5100, 15000, true).state, 'release');
  assert.equal(run(h, 15100, 15800, false).state, 'idle');
  assert.equal(run(h, 15900, 25000, true).state, 'fired');
});
