// Âm thanh nhỏ tạo bằng Web Audio, không cần tệp âm thanh.
let ctx;
let enabled = true;
export const setSound = (on) => { enabled = on; };
export function unlockSound() { ctx ??= new AudioContext(); if (ctx.state === 'suspended') ctx.resume(); }

function tone(freq, at, length, volume = .12, type = 'sine') {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(volume, t + .012);
  g.gain.exponentialRampToValueAtTime(.0001, t + length);
  o.connect(g).connect(ctx.destination);
  o.start(t); o.stop(t + length);
}
const play = (fn) => () => { if (enabled && ctx) fn(); };

export const sounds = {
  tick: play(() => tone(880, 0, .16)),
  ready: play(() => { tone(659, 0, .16); tone(988, .12, .26); }),
  done: play(() => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .1, .3))),
  shutter: play(() => {
    const n = ctx.sampleRate * .09, buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    g.gain.value = .3; s.buffer = buf; s.connect(g).connect(ctx.destination); s.start();
  }),
};
