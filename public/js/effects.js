// Định nghĩa bộ lọc màu, các thanh chỉnh và phép tự cân sáng.

const base = {
  lift: [0, 0, 0], gamma: [1, 1, 1], gain: [1, 1, 1],
  sat: 1, contrast: 1, glow: 0, grain: 0, vignette: 0,
};

/** lift: nâng vùng tối, gamma: vùng trung gian (lớn hơn = sáng hơn), gain: vùng sáng. */
export const FILTERS = [
  { id: 'none', name: 'Tự nhiên', ...base },
  { id: 'milk', name: 'Sữa dâu', ...base, lift: [.03, .016, .022], gamma: [1.07, 1.02, 1.04], gain: [1.01, .975, .99], sat: .97, glow: .05 },
  { id: 'peach', name: 'Đào chín', ...base, lift: [.02, .008, .004], gamma: [1.08, 1.02, .97], gain: [1.02, .98, .93], sat: 1.05, glow: .04 },
  { id: 'butter', name: 'Bơ mật ong', ...base, lift: [.016, .011, 0], gamma: [1.05, 1.03, .94], gain: [1.02, 1, .89], glow: .03 },
  { id: 'matcha', name: 'Matcha', ...base, lift: [.01, .022, .015], gamma: [.98, 1.05, .98], gain: [.98, 1.01, .95], sat: .9 },
  { id: 'seoul', name: 'Trời Seoul', ...base, lift: [.008, .014, .03], gamma: [.97, 1.02, 1.08], gain: [.97, 1, 1.03], sat: .97, contrast: 1.03 },
  { id: 'dream', name: 'Mộng mơ', ...base, lift: [.04, .03, .05], gamma: [1.05, 1.01, 1.08], gain: [1, .97, 1.01], sat: .92, contrast: .96, glow: .16 },
  { id: 'film', name: 'Phim 1998', ...base, lift: [.028, .024, .015], gamma: [1.03, 1, .95], gain: [1, .97, .9], sat: .92, contrast: 1.08, grain: .035, vignette: .22 },
  { id: 'mono', name: 'Đen trắng', ...base, lift: [.012, .012, .012], gamma: [1.03, 1.03, 1.03], sat: 0, contrast: 1.12, grain: .02, vignette: .12 },
];

export const SLIDERS = [
  { group: 'Làn da', id: 'smooth', name: 'Mịn da', min: 0, max: 100, value: 40 },
  { group: 'Làn da', id: 'bright', name: 'Sáng da', min: 0, max: 100, value: 12 },
  { group: 'Làn da', id: 'rosy', name: 'Hồng hào', min: 0, max: 100, value: 10 },
  { group: 'Ánh sáng', id: 'exposure', name: 'Độ sáng', min: -50, max: 50, value: 0 },
  { group: 'Ánh sáng', id: 'shadows', name: 'Bù vùng tối', min: 0, max: 100, value: 10 },
  { group: 'Ánh sáng', id: 'contrast', name: 'Tương phản', min: -50, max: 50, value: 0 },
  { group: 'Ánh sáng', id: 'warmth', name: 'Lạnh / ấm', min: -50, max: 50, value: 0 },
  { group: 'Chất lượng ảnh', id: 'denoise', name: 'Khử nhiễu', min: 0, max: 100, value: 20 },
  { group: 'Chất lượng ảnh', id: 'clarity', name: 'Độ nét', min: 0, max: 100, value: 22 },
];

export const defaultParams = () => ({
  filter: 'none', strength: 80, auto: true,
  ...Object.fromEntries(SLIDERS.map((s) => [s.id, s.value])),
});

export const NEUTRAL_GAIN = [1, 1, 1];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/**
 * Tính hệ số cân sáng và cân bằng trắng (không gian tuyến tính) từ một ảnh thu nhỏ RGBA.
 * Phần giữa khung hình được tính nặng hơn vì khuôn mặt thường ở đó.
 * Camera nào cũng đã tự chỉnh sáng, nên ở đây chỉ sửa khi ảnh thật sự tối hoặc gắt, và không để vùng sáng bị cháy.
 */
export function computeAutoGain(data, width, height) {
  let luma = 0, weight = 0;
  let gr = 0, gg = 0, gb = 0, neutral = 0;
  const levels = new Uint32Array(256), total = width * height;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const r = data[i] / 255, g = data[i + 1] / 255, b = data[i + 2] / 255;
      const l = .299 * r + .587 * g + .114 * b;
      const dx = x / width - .5, dy = y / height - .5;
      const w = 1 - 1.2 * (dx * dx + dy * dy);
      luma += l * w; weight += w;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      levels[Math.round(max * 255)]++;
      if (l > .2 && l < .92 && max - min < .28 * max) { gr += r; gg += g; gb += b; neutral++; }
    }
  }
  const mean = luma / weight;
  if (mean < .015) return NEUTRAL_GAIN; // khung hình đen, camera chưa lên hình
  // Mức sáng mà 95% số điểm ảnh nằm dưới: tăng sáng tới khi mức này gần chạm trắng thì dừng.
  let top = 255;
  for (let left = total * .05; top > 0 && (left -= levels[top]) > 0;) top--;
  const room = Math.max(1, (.95 / Math.max(top / 255, .05)) ** 2.2);
  const wanted = mean < .38 ? .38 : mean > .62 ? .62 : mean;
  const exposure = clamp((wanted / mean) ** 1.1, .8, Math.min(1.9, room));

  let wb = [1, 1, 1];
  if (neutral > total * .08) {
    const avg = (gr + gg + gb) / 3;
    wb = [gr, gg, gb].map((c) => clamp((avg / c) ** 1.1, .92, 1.1));
  }
  return wb.map((c) => c * exposure);
}
