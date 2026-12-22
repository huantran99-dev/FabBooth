// Định nghĩa bộ lọc màu, các thanh chỉnh và phép tự cân sáng.

const base = {
  lift: [0, 0, 0], gamma: [1, 1, 1], gain: [1, 1, 1],
  sat: 1, contrast: 1, glow: 0, grain: 0, vignette: 0,
};

/** lift: nâng vùng tối, gamma: vùng trung gian (lớn hơn = sáng hơn), gain: vùng sáng. */
export const FILTERS = [
  { id: 'none', name: 'Tự nhiên', ...base },
  { id: 'milk', name: 'Sữa dâu', ...base, lift: [.07, .045, .055], gamma: [1.1, 1.03, 1.06], gain: [1.02, .97, .99], sat: .92, contrast: .94, glow: .16 },
  { id: 'peach', name: 'Đào chín', ...base, lift: [.045, .02, .01], gamma: [1.12, 1.03, .96], gain: [1.03, .98, .92], sat: 1.06, contrast: .98, glow: .1 },
  { id: 'butter', name: 'Bơ mật ong', ...base, lift: [.035, .025, 0], gamma: [1.07, 1.05, .92], gain: [1.03, 1, .87], sat: 1, contrast: 1, glow: .08 },
  { id: 'matcha', name: 'Matcha', ...base, lift: [.02, .045, .03], gamma: [.98, 1.07, .97], gain: [.98, 1.01, .94], sat: .86, contrast: .96, glow: .06 },
  { id: 'seoul', name: 'Trời Seoul', ...base, lift: [.015, .03, .06], gamma: [.97, 1.03, 1.1], gain: [.97, 1, 1.04], sat: .95, contrast: 1.02 },
  { id: 'dream', name: 'Mộng mơ', ...base, lift: [.08, .06, .1], gamma: [1.07, 1.02, 1.12], gain: [1, .96, 1.02], sat: .88, contrast: .88, glow: .42 },
  { id: 'film', name: 'Phim 1998', ...base, lift: [.05, .045, .03], gamma: [1.04, 1, .94], gain: [1, .97, .88], sat: .88, contrast: 1.1, grain: .075, vignette: .3 },
  { id: 'mono', name: 'Đen trắng', ...base, lift: [.03, .03, .03], gamma: [1.06, 1.06, 1.06], sat: 0, contrast: 1.12, grain: .04, vignette: .15 },
];

export const SLIDERS = [
  { group: 'Làn da', id: 'smooth', name: 'Mịn da', min: 0, max: 100, value: 45 },
  { group: 'Làn da', id: 'bright', name: 'Sáng da', min: 0, max: 100, value: 25 },
  { group: 'Làn da', id: 'rosy', name: 'Hồng hào', min: 0, max: 100, value: 20 },
  { group: 'Ánh sáng', id: 'exposure', name: 'Độ sáng', min: -50, max: 50, value: 0 },
  { group: 'Ánh sáng', id: 'shadows', name: 'Bù vùng tối', min: 0, max: 100, value: 20 },
  { group: 'Ánh sáng', id: 'contrast', name: 'Tương phản', min: -50, max: 50, value: 0 },
  { group: 'Ánh sáng', id: 'warmth', name: 'Lạnh / ấm', min: -50, max: 50, value: 0 },
  { group: 'Chất lượng ảnh', id: 'denoise', name: 'Khử nhiễu', min: 0, max: 100, value: 50 },
  { group: 'Chất lượng ảnh', id: 'clarity', name: 'Độ nét', min: 0, max: 100, value: 30 },
];

export const defaultParams = () => ({
  filter: 'milk', strength: 80, auto: true,
  ...Object.fromEntries(SLIDERS.map((s) => [s.id, s.value])),
});

export const NEUTRAL_GAIN = [1, 1, 1];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * Tính hệ số cân sáng và cân bằng trắng (không gian tuyến tính) từ một ảnh thu nhỏ RGBA.
 * Phần giữa khung hình được tính nặng hơn vì khuôn mặt thường ở đó.
 */
export function computeAutoGain(data, width, height) {
  let luma = 0, weight = 0, bright = 0;
  let gr = 0, gg = 0, gb = 0, neutral = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
      const l = .299 * r + .587 * g + .114 * b;
      const dx = x / width - .5, dy = y / height - .5;
      const w = 1 - 1.2 * (dx * dx + dy * dy);
      luma += l * w; weight += w;
      if (l > .92) bright++;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      if (l > .2 && l < .92 && max - min < .28 * max) { gr += r; gg += g; gb += b; neutral++; }
    }
  }
  const total = width * height;
  const mean = luma / weight;
  if (mean < .015) return NEUTRAL_GAIN; // khung hình đen, camera chưa lên hình
  // Khi đã có nhiều vùng cháy sáng thì hạn chế tăng sáng thêm.
  const ceiling = 2.1 - 1.1 * clamp(bright / total / .25, 0, 1);
  const exposure = clamp((.52 / mean) ** (2.2 * .6), .72, ceiling);

  let wb = [1, 1, 1];
  if (neutral > total * .08) {
    const avg = (gr + gg + gb) / 3;
    wb = [gr, gg, gb].map((c) => clamp((avg / c) ** (2.2 * .6), .85, 1.18));
  }
  return wb.map((c) => c * exposure);
}
