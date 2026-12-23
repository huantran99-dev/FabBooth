// Nét vẽ dùng chung cho các sticker SVG có viền nâu.
export const INK = '#5b3836';
export const wrap = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 3}" height="${h * 3}"><g stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none">${body}</g></svg>`;

export const eyes = (x, y, gap, r = 6) => [-1, 1].map((s) => `<ellipse cx="${x + s * gap}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="${INK}" stroke="none"/><circle cx="${x + s * gap + r * .3}" cy="${y - r * .45}" r="${r * .36}" fill="#fff" stroke="none"/>`).join('');
export const happy = (x, y, gap, r = 9) => [-1, 1].map((s) => `<path d="M${x + s * gap - r} ${y + 3}q${r} ${-r * 1.3} ${r * 2} 0"/>`).join('');
export const cheeks = (x, y, gap, c = '#ff9fb0', r = 10) => [-1, 1].map((s) => `<ellipse cx="${x + s * gap}" cy="${y}" rx="${r}" ry="${r * .65}" fill="${c}" stroke="none"/>`).join('');
export const mouth = (x, y, r = 6) => `<path stroke-width="4" d="M${x - r * 2} ${y}q${r} ${r * 1.4} ${r * 2} 0q${r} ${r * 1.4} ${r * 2} 0"/>`;
export const smile = (x, y, r = 8) => `<path d="M${x - r} ${y}q${r} ${r * 1.5} ${r * 2} 0" />`;
export const heart = (cx, cy, s, fill, extra = '') => `<path transform="translate(${cx} ${cy}) scale(${s})" stroke-width="${5 / s}" fill="${fill}" ${extra} d="M0 32C-46 4-40-34-16-34-6-34 0-26 0-20 0-26 6-34 16-34 40-34 46 4 0 32Z"/>`;
export const shine = (d, w = 6) => `<path stroke="#fff" stroke-width="${w}" opacity=".85" d="${d}"/>`;
export const flower = (cx, cy, r, petal, core = '#ffd45e', n = 5) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    s += `<circle cx="${(cx + Math.cos(a) * r * .62).toFixed(1)}" cy="${(cy + Math.sin(a) * r * .62).toFixed(1)}" r="${r * .43}" fill="${petal}"/>`;
  }
  return `${s}<circle cx="${cx}" cy="${cy}" r="${r * .42}" fill="${petal}" stroke="none"/><circle cx="${cx}" cy="${cy}" r="${r * .28}" fill="${core}" stroke-width="4"/>`;
};
export const bow = (cx, cy, s, fill, dark) => `<g transform="translate(${cx} ${cy}) scale(${s})">
  <path fill="${dark}" d="M-6 8C-14 30-26 42-40 48L-22 50-18 62C-4 46 0 28 2 12ZM6 8C14 30 26 42 40 48L22 50 18 62C4 46 0 28-2 12Z"/>
  <path fill="${fill}" d="M-8-2C-30-36-70-38-74-22-78-6-78 14-72 24-64 36-30 22-8 8ZM8-2C30-36 70-38 74-22 78-6 78 14 72 24 64 36 30 22 8 8Z"/>
  <path stroke-width="4" d="M-22 0C-36-6-46-8-56-6M-22 8C-34 10-42 12-50 16M22 0C36-6 46-8 56-6M22 8C34 10 42 12 50 16"/>
  <rect x="-14" y="-14" width="28" height="30" rx="12" fill="${fill}"/></g>`;

export const S = (id, name, group, w, h, body, opts = {}) => ({ id, name, group, w, h, svg: wrap(w, h, body), outline: true, ...opts });
