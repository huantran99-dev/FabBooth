// Bộ sticker vẽ tay bằng SVG. Mỗi hình được chuyển thành canvas có viền trắng như sticker bế.

const INK = '#5b3836';
const wrap = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 3}" height="${h * 3}"><g stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none">${body}</g></svg>`;

const eyes = (x, y, gap, r = 6) => [-1, 1].map((s) => `<ellipse cx="${x + s * gap}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="${INK}" stroke="none"/><circle cx="${x + s * gap + r * .3}" cy="${y - r * .45}" r="${r * .36}" fill="#fff" stroke="none"/>`).join('');
const happy = (x, y, gap, r = 9) => [-1, 1].map((s) => `<path d="M${x + s * gap - r} ${y + 3}q${r} ${-r * 1.3} ${r * 2} 0"/>`).join('');
const cheeks = (x, y, gap, c = '#ff9fb0', r = 10) => [-1, 1].map((s) => `<ellipse cx="${x + s * gap}" cy="${y}" rx="${r}" ry="${r * .65}" fill="${c}" stroke="none"/>`).join('');
const mouth = (x, y, r = 6) => `<path stroke-width="4" d="M${x - r * 2} ${y}q${r} ${r * 1.4} ${r * 2} 0q${r} ${r * 1.4} ${r * 2} 0"/>`;
const smile = (x, y, r = 8) => `<path d="M${x - r} ${y}q${r} ${r * 1.5} ${r * 2} 0" />`;
const heart = (cx, cy, s, fill, extra = '') => `<path transform="translate(${cx} ${cy}) scale(${s})" stroke-width="${5 / s}" fill="${fill}" ${extra} d="M0 32C-46 4-40-34-16-34-6-34 0-26 0-20 0-26 6-34 16-34 40-34 46 4 0 32Z"/>`;
const shine = (d, w = 6) => `<path stroke="#fff" stroke-width="${w}" opacity=".85" d="${d}"/>`;
const flower = (cx, cy, r, petal, core = '#ffd45e', n = 5) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    s += `<circle cx="${(cx + Math.cos(a) * r * .62).toFixed(1)}" cy="${(cy + Math.sin(a) * r * .62).toFixed(1)}" r="${r * .43}" fill="${petal}"/>`;
  }
  return `${s}<circle cx="${cx}" cy="${cy}" r="${r * .42}" fill="${petal}" stroke="none"/><circle cx="${cx}" cy="${cy}" r="${r * .28}" fill="${core}" stroke-width="4"/>`;
};
const bow = (cx, cy, s, fill, dark) => `<g transform="translate(${cx} ${cy}) scale(${s})">
  <path fill="${dark}" d="M-6 8C-14 30-26 42-40 48L-22 50-18 62C-4 46 0 28 2 12ZM6 8C14 30 26 42 40 48L22 50 18 62C4 46 0 28-2 12Z"/>
  <path fill="${fill}" d="M-8-2C-30-36-70-38-74-22-78-6-78 14-72 24-64 36-30 22-8 8ZM8-2C30-36 70-38 74-22 78-6 78 14 72 24 64 36 30 22 8 8Z"/>
  <path stroke-width="4" d="M-22 0C-36-6-46-8-56-6M-22 8C-34 10-42 12-50 16M22 0C36-6 46-8 56-6M22 8C34 10 42 12 50 16"/>
  <rect x="-14" y="-14" width="28" height="30" rx="12" fill="${fill}"/></g>`;

const S = (id, name, group, w, h, body, opts = {}) => ({ id, name, group, w, h, svg: wrap(w, h, body), outline: true, ...opts });

export const GROUPS = [
  { id: 'lab', name: 'EIU và EIU FabLab' },
  { id: 'wear', name: 'Đeo lên mặt' },
  { id: 'pals', name: 'Bạn nhỏ' },
  { id: 'sweet', name: 'Đồ ngọt' },
  { id: 'deco', name: 'Trang trí' },
];

export const STICKERS = [
  // EIU FabLab
  { id: 'logo', name: 'Logo EIU FabLab', group: 'lab', w: 190, h: 218, src: '/brand/eiu-fablab.png', outline: false },
  { id: 'logo-eiu', name: 'Logo EIU', group: 'lab', w: 270, h: 98, src: '/brand/eiu.png', outline: false },
  S('gradcap', 'Mũ tốt nghiệp', 'lab', 240, 170, `
    <path fill="#0d2f4e" d="M62 78V122Q120 156 178 122V78Z"/><path fill="#134169" d="M120 18L226 66 120 114 14 66Z"/>
    ${shine('M52 64L104 41', 5)}<path stroke="#d3a95f" stroke-width="7" d="M120 66L204 82V116"/><circle cx="120" cy="66" r="8" fill="#d3a95f"/>
    <path fill="#ffd45e" d="M196 114H212L218 148H190Z"/>`),
  S('goggles', 'Kính bảo hộ', 'lab', 270, 120, `
    <path fill="#0d4069" d="M6 44L34 38V82L6 76ZM264 44L236 38V82L264 76Z"/>
    <path fill="#ffd45e" d="M58 14H212Q242 14 242 46V66Q242 104 206 104 168 104 154 82 146 70 135 70 124 70 116 82 102 104 64 104 28 104 28 66V46Q28 14 58 14Z"/>
    <path fill="#bfe6fb" fill-opacity=".8" d="M62 30H116Q122 30 121 40 118 88 66 88 44 88 44 64V48Q44 30 62 30ZM208 30H154Q148 30 149 40 152 88 204 88 226 88 226 64V48Q226 30 208 30Z"/>${shine('M58 62q2-14 14-18M164 62q2-14 14-18')}`),
  S('robot', 'Robot', 'lab', 190, 190, `
    <path d="M95 36V16"/><circle cx="95" cy="13" r="9" fill="#cd2027"/><path fill="#33459d" d="M10 88H28V128H10ZM162 88H180V128H162Z"/>
    <rect x="26" y="36" width="138" height="118" rx="32" fill="#dce9fb"/><rect x="42" y="56" width="106" height="72" rx="24" fill="#0d4069"/>
    <g fill="#8ef0b4" stroke="none"><ellipse cx="72" cy="86" rx="8" ry="11"/><ellipse cx="118" cy="86" rx="8" ry="11"/></g><path stroke="#8ef0b4" d="M85 104q10 10 20 0"/>
    <g fill="#ff9fb0" stroke="none"><ellipse cx="56" cy="107" rx="8" ry="5"/><ellipse cx="134" cy="107" rx="8" ry="5"/></g><path fill="#139b49" d="M62 154H128V176H62Z"/>`),
  S('printer', 'Máy in 3D', 'lab', 200, 200, `
    <path fill="#33459d" fill-rule="evenodd" d="M30 14H170Q186 14 186 30V170Q186 186 170 186H30Q14 186 14 170V30Q14 14 30 14ZM36 36V146H164V36Z"/><path fill="#eef4ff" d="M36 36H164V146H36Z"/>
    <path stroke-width="7" d="M38 56H162"/><path fill="#cd2027" d="M84 42H116V68L104 82H96L84 68Z"/>
    ${heart(100, 112, .6, '#ff8fa6')}<path fill="#139b49" d="M58 134H142V144H58Z"/>
    <g fill="#fff" stroke="none"><circle cx="82" cy="164" r="5"/><circle cx="118" cy="164" r="5"/></g><path stroke="#fff" stroke-width="4" d="M94 166q6 6 12 0"/>`),
  S('gear', 'Bánh răng', 'lab', 190, 190, `
    <path fill="#5fc487" d="${Array.from({ length: 32 }, (_, i) => { const a = ((i + .5) / 32) * Math.PI * 2, d = i % 4 < 2 ? 84 : 65; return (i ? 'L' : 'M') + (95 + Math.cos(a) * d).toFixed(1) + ' ' + (95 + Math.sin(a) * d).toFixed(1); }).join('')}Z"/><circle cx="95" cy="95" r="45" fill="#fff"/>
    ${eyes(95, 90, 18, 6)}${cheeks(95, 104, 31, '#ffb0c0', 8)}${smile(95, 98, 6)}`),
  S('drone', 'Drone', 'lab', 240, 150, `
    <path stroke-width="9" d="M46 44L88 72M194 44L152 72"/><g fill="#ffb9bd"><ellipse cx="46" cy="32" rx="38" ry="10"/></g><g fill="#b9e6c8"><ellipse cx="194" cy="32" rx="38" ry="10"/></g><path stroke-width="7" d="M46 34V48M194 34V48"/>
    <path fill="#33459d" d="M120 46C164 46 178 68 176 92 174 118 150 126 120 126 90 126 66 118 64 92 62 68 76 46 120 46Z"/><ellipse cx="120" cy="86" rx="40" ry="26" fill="#fff"/>
    ${eyes(120, 82, 15, 5.5)}${cheeks(120, 94, 27, '#ffb0c0', 7)}${smile(120, 90, 5)}<path d="M84 124L72 140M156 124L168 140"/>`),

  // Đeo lên mặt
  S('bunny-ears', 'Tai thỏ', 'wear', 240, 170, `
    <path fill="#fff" d="M70 160C40 110 34 20 62 14 92 8 104 90 104 156ZM170 160C200 110 206 20 178 14 148 8 136 90 136 156Z"/>
    <path fill="#ffc2cf" stroke="none" d="M76 142C58 104 54 42 66 38 80 36 88 96 88 140ZM164 142C182 104 186 42 174 38 160 36 152 96 152 140Z"/>`),
  S('bear-ears', 'Tai gấu', 'wear', 260, 110, `
    <path fill="#c98f66" d="M14 92C2 40 34 10 66 14 96 18 106 46 98 74 70 74 40 82 14 92ZM246 92C258 40 226 10 194 14 164 18 154 46 162 74 190 74 220 82 246 92Z"/>
    <path fill="#f6cdb0" stroke="none" d="M32 76C26 50 42 32 62 34 78 36 84 50 80 64 62 64 46 70 32 76ZM228 76C234 50 218 32 198 34 182 36 176 50 180 64 198 64 214 70 228 76Z"/>`),
  S('cat-ears', 'Tai mèo', 'wear', 260, 120, `
    <path fill="#6d5a5e" d="M16 108C12 66 18 30 28 12 58 26 86 50 102 82 70 84 42 92 16 108ZM244 108C248 66 242 30 232 12 202 26 174 50 158 82 190 84 218 92 244 108Z"/>
    <path fill="#ffb3c4" stroke="none" d="M32 84C30 62 32 46 36 36 54 46 68 58 78 72 60 74 46 78 32 84ZM228 84C230 62 228 46 224 36 206 46 192 58 182 72 200 74 214 78 228 84Z"/>`),
  S('crown', 'Vương miện', 'wear', 220, 140, `
    <path fill="#ffd45e" d="M26 122L14 44 66 76 110 18 154 76 206 44 194 122Q110 136 26 122Z"/>
    <path stroke-width="4" d="M24 104Q110 118 196 104"/>
    <circle cx="14" cy="38" r="9" fill="#ff8fa6"/><circle cx="110" cy="14" r="9" fill="#ff8fa6"/><circle cx="206" cy="38" r="9" fill="#ff8fa6"/>
    ${heart(110, 82, .42, '#f2607c')}<circle cx="62" cy="92" r="7" fill="#a9ddf3" stroke-width="4"/><circle cx="158" cy="92" r="7" fill="#a9ddf3" stroke-width="4"/>`),
  S('flower-crown', 'Vòng hoa', 'wear', 300, 120, `
    <path stroke="#7db98a" stroke-width="9" d="M18 92Q150 10 282 92"/>
    <path fill="#a8d8a8" stroke-width="4" d="M84 40q-18-20-34-10q8 20 34 10ZM216 40q18-20 34-10q-8 20-34 10ZM116 58q-6 22 12 28q8-16-12-28ZM184 58q6 22-12 28q-8-16 12-28Z"/>
    ${flower(34, 84, 28, '#ffc9d6')}${flower(90, 54, 32, '#fff')}${flower(150, 42, 38, '#ff9db3')}${flower(210, 54, 32, '#fff')}${flower(266, 84, 28, '#ffc9d6')}`),
  S('heart-glasses', 'Kính trái tim', 'wear', 260, 110, `
    <path stroke-width="8" d="M112 46Q130 34 148 46M14 38L6 30M246 38L254 30"/>
    ${heart(64, 54, 1.18, '#ff6f8c', 'fill-opacity=".72"')}${heart(196, 54, 1.18, '#ff6f8c', 'fill-opacity=".72"')}
    ${shine('M36 34q4-10 14-10M168 34q4-10 14-10')}`, { outline: false }),
  S('round-glasses', 'Kính tròn', 'wear', 260, 110, `
    <g stroke-width="9"><circle cx="68" cy="56" r="44" fill="#fff" fill-opacity=".14"/><circle cx="192" cy="56" r="44" fill="#fff" fill-opacity=".14"/>
    <path d="M112 50Q130 36 148 50M24 48L6 40M236 48L254 40"/></g>${shine('M42 44q6-14 18-18M166 44q6-14 18-18')}`, { outline: false }),
  S('blush', 'Má hồng', 'wear', 260, 70, `
    <g stroke="none" fill="#ff7f9a" opacity=".5"><ellipse cx="44" cy="35" rx="38" ry="26"/><ellipse cx="216" cy="35" rx="38" ry="26"/></g>
    <g stroke="#f2607c" stroke-width="5"><path d="M26 44l8-18M42 46l8-18M58 44l8-18M194 44l8-18M210 46l8-18M226 44l8-18"/></g>`, { outline: false }),
  S('whiskers', 'Ria mèo', 'wear', 260, 110, `
    <path fill="#ff8fa6" d="M116 30Q130 22 144 30Q142 44 130 48Q118 44 116 30Z"/><path d="M130 48v10M106 62q12 14 24-4q12 18 24 4"/>
    <path d="M74 44L10 30M74 58L6 60M76 72L14 90M186 44L250 30M186 58L254 60M184 72L246 90"/>`, { outline: false }),

  // Bạn nhỏ
  S('mochi', 'Thỏ trắng', 'pals', 200, 190, `
    <path fill="#fff" d="M62 74C40 46 40 8 60 8 80 8 88 40 88 64ZM138 74C160 46 160 8 140 8 120 8 112 40 112 64Z"/>
    <path fill="#ffc2cf" stroke="none" d="M66 58C56 42 54 24 62 22 72 22 76 44 77 58ZM134 58C144 42 146 24 138 22 128 22 124 44 123 58Z"/>
    <path fill="#fff" d="M100 54C158 54 188 96 186 134 184 170 150 180 100 180 50 180 16 170 14 134 12 96 42 54 100 54Z"/>
    ${eyes(100, 118, 34, 7)}${cheeks(100, 136, 54, '#ffb0c0', 13)}${mouth(100, 128)}`),
  S('bear', 'Gấu nâu', 'pals', 200, 180, `
    <circle cx="44" cy="44" r="28" fill="#c98f66"/><circle cx="156" cy="44" r="28" fill="#c98f66"/><circle cx="44" cy="46" r="13" fill="#f6cdb0" stroke="none"/><circle cx="156" cy="46" r="13" fill="#f6cdb0" stroke="none"/>
    <path fill="#c98f66" d="M100 24C156 24 186 62 184 104 182 150 146 170 100 170 54 170 18 150 16 104 14 62 44 24 100 24Z"/>
    <ellipse cx="100" cy="122" rx="34" ry="27" fill="#fbe5d3" stroke="none"/><ellipse cx="100" cy="110" rx="11" ry="8" fill="${INK}" stroke="none"/>
    ${eyes(100, 92, 42, 7)}${cheeks(100, 118, 62, '#f58f8f', 11)}${mouth(100, 122, 6)}`),
  S('cat', 'Mèo vàng', 'pals', 200, 180, `
    <path fill="#ffd08a" d="M32 84L30 18 76 40Q100 34 124 40L170 18 168 84Q186 104 180 128C172 160 140 170 100 170 60 170 28 160 20 128Q14 104 32 84Z"/>
    <path fill="#f5a95a" stroke="none" d="M86 40h28l-6 26h-4l-4-14-4 14h-4ZM22 110l24 4-1 8-24 0ZM178 110l-24 4 1 8 24 0Z"/>
    ${happy(100, 108, 38, 12)}${cheeks(100, 130, 56, '#ff9fa0', 12)}<path fill="#f2607c" stroke-width="4" d="M94 116h12l-6 7Z"/>${mouth(100, 126)}`),
  S('chick', 'Gà con', 'pals', 190, 180, `
    <path d="M84 24q-6-18 6-16q2 8 4 14q8-18 16-8q-4 8-10 12"/>
    <path fill="#ffe27a" d="M95 24C146 24 172 66 172 108 172 150 138 168 95 168 52 168 18 150 18 108 18 66 44 24 95 24Z"/>
    <path fill="#ffce4d" d="M20 104q-18 14-6 32q14-2 20-14M170 104q18 14 6 32q-14-2-20-14"/>
    ${eyes(95, 90, 36, 7)}${cheeks(95, 110, 54, '#ffab87', 12)}<path fill="#ff9a4d" d="M80 104Q95 90 110 104Q95 120 80 104Z"/>`),
  S('frog', 'Ếch xanh', 'pals', 200, 170, `
    <path fill="#a9dba0" d="M30 60C22 24 72 10 84 42Q100 38 116 42C128 10 178 24 170 60 190 78 190 112 178 132 160 156 130 160 100 160 70 160 40 156 22 132 10 112 10 78 30 60Z"/>
    ${eyes(100, 48, 45, 9)}${cheeks(100, 98, 62, '#ff9fb0', 13)}<path d="M62 94Q100 130 138 94"/>`),
  S('puppy', 'Cún con', 'pals', 210, 180, `
    <path fill="#fff6e9" d="M105 22C160 22 178 62 176 106 174 152 146 168 105 168 64 168 36 152 34 106 32 62 50 22 105 22Z"/>
    <path fill="#e2ad7b" d="M58 34C24 26 4 62 10 104 14 130 38 128 44 104 48 84 52 60 58 34ZM152 34C186 26 206 62 200 104 196 130 172 128 166 104 162 84 158 60 152 34Z"/>
    ${eyes(105, 92, 32, 7)}<ellipse cx="105" cy="108" rx="12" ry="9" fill="${INK}" stroke="none"/>${mouth(105, 120, 7)}<path fill="#ff8fa6" stroke-width="4" d="M97 128q0 18 8 18t8-18Z"/>${cheeks(105, 118, 50, '#ffb7a6', 10)}`),

  // Đồ ngọt
  S('strawberry', 'Dâu tây', 'sweet', 160, 180, `
    <path fill="#ff6c82" d="M80 46C120 30 152 50 146 92 140 132 104 170 80 170 56 170 20 132 14 92 8 50 40 30 80 46Z"/>
    <path fill="#8fcf8a" d="M80 48C62 62 44 58 34 46 46 42 52 36 56 28 66 34 74 34 78 30L74 10 88 8 86 30C92 34 98 32 106 26 108 36 116 42 128 46 114 60 96 62 80 48Z"/>
    <g fill="#fff0b8" stroke="none"><ellipse cx="42" cy="76" rx="4" ry="6"/><ellipse cx="118" cy="76" rx="4" ry="6"/><ellipse cx="80" cy="72" rx="4" ry="6"/><ellipse cx="80" cy="146" rx="4" ry="6"/><ellipse cx="54" cy="132" rx="4" ry="6"/><ellipse cx="106" cy="132" rx="4" ry="6"/></g>
    ${eyes(80, 100, 24, 5.5)}${cheeks(80, 112, 40, '#ffb0b8', 8)}${smile(80, 108, 7)}`),
  S('cherry', 'Cherry', 'sweet', 180, 180, `
    <path stroke-width="6" d="M54 112C60 70 88 36 126 18 124 60 128 86 132 104"/>
    <path fill="#8fcf8a" d="M126 20C146 2 170 10 174 30 154 44 134 38 126 20Z"/>
    <circle cx="50" cy="136" r="36" fill="#f04f68"/><circle cx="132" cy="134" r="36" fill="#f04f68"/>${shine('M30 126q4-12 14-14M112 124q4-12 14-14')}`),
  S('peach', 'Đào', 'sweet', 180, 170, `
    <path fill="#8fcf8a" d="M92 34C96 12 122 4 142 14 138 34 114 44 92 34Z"/>
    <path fill="#ffbfae" d="M90 40C118 22 166 40 164 88 162 134 124 158 90 160 56 158 18 134 16 88 14 40 62 22 90 40Z"/>
    <path d="M90 40C78 52 74 62 76 74"/>${eyes(90, 100, 30, 6)}${cheeks(90, 116, 48, '#ff8d8d', 11)}${smile(90, 108, 8)}`),
  S('cake', 'Bánh kem', 'sweet', 190, 190, `
    <path fill="#fff" d="M24 82H166V160Q166 174 152 174H38Q24 174 24 160Z"/><path fill="#ffe2a8" stroke="none" d="M27 112H163V132H27Z"/><path stroke-width="4" d="M24 110H166M24 134H166"/>
    <path fill="#ffb3c4" d="M18 84Q18 62 44 62H146Q172 62 172 84C172 104 150 104 148 90 146 108 122 108 120 92 118 116 92 116 90 92 88 108 66 108 64 90 60 104 18 106 18 84Z"/>
    <path fill="#ff6c82" d="M95 22C112 14 124 26 120 42 116 56 102 64 95 64 88 64 74 56 70 42 66 26 78 14 95 22Z"/><path fill="#8fcf8a" stroke-width="4" d="M95 24q-12 6-18-4q12-2 18-10q6 8 18 10q-6 10-18 4Z"/>
    ${eyes(95, 146, 22, 5)}${smile(95, 150, 6)}`),
  S('milk', 'Sữa dâu', 'sweet', 150, 200, `
    <path fill="#fff" d="M28 78L48 36H104L124 78V178Q124 190 112 190H40Q28 190 28 178Z"/><path fill="#ffb3c4" d="M28 78H124V178Q124 190 112 190H40Q28 190 28 178Z"/>
    <path fill="#fff" d="M46 18H106V38H46Z"/><path d="M28 78H124M48 38L62 78"/><path fill="#fff" stroke="none" d="M31 104h90v52H31Z"/>
    ${eyes(76, 126, 20, 5.5)}${cheeks(76, 138, 34, '#ffb0c0', 8)}${smile(76, 132, 6)}`),
  S('bungeo', 'Bánh cá', 'sweet', 230, 150, `
    <path fill="#e8a45c" d="M14 80C22 30 78 14 122 32 142 40 156 50 166 60 178 40 200 26 218 24 212 44 208 60 208 76 208 92 214 108 220 124 200 122 180 112 166 94 150 116 118 130 88 128 48 126 18 110 14 80Z"/>
    <path stroke-width="4" d="M78 34Q100 76 76 126M102 52q14 10 0 22M126 52q14 10 0 22M114 78q14 10 0 22M188 58l14-10M188 78h14M188 94l14 10"/>
    ${eyes(48, 74, 0, 7)}<ellipse cx="54" cy="96" rx="11" ry="7" fill="#ff9a86" stroke="none"/><path d="M16 88q10 8 18 2"/>`),
  S('icecream', 'Kem ốc quế', 'sweet', 150, 200, `
    <path fill="#f3bd78" d="M36 98L74 190 114 98Z"/><path stroke-width="4" d="M52 100L88 158M98 100L62 158M44 118L74 98"/>
    <path fill="#fff" d="M20 88C10 66 28 54 34 52 30 20 60 10 76 10 96 10 122 22 116 52 124 54 142 68 130 88 124 104 106 100 100 94 92 108 72 108 66 94 56 106 28 106 20 88Z"/>
    <path fill="#ffc2cf" stroke="none" d="M37 50C35 24 60 13 76 13 94 13 118 24 113 50 98 62 84 48 74 58 62 66 48 62 37 50Z"/>
    ${eyes(75, 70, 20, 5)}${cheeks(75, 80, 34, '#ffb0c0', 8)}${smile(75, 74, 5)}`),

  // Trang trí
  S('heart', 'Trái tim', 'deco', 180, 160, `${heart(90, 82, 1.9, '#ff6f8c')}${shine('M34 56q6-22 26-24', 9)}`),
  S('hearts', 'Chùm tim', 'deco', 200, 170, `${heart(70, 100, 1.35, '#ff9db3')}${heart(142, 56, .9, '#f2607c')}${heart(156, 128, .58, '#ffd45e')}`),
  S('bow', 'Nơ hồng', 'deco', 200, 140, bow(100, 54, 1.2, '#ffb3c4', '#ff94aa')),
  S('bow-blue', 'Nơ xanh', 'deco', 200, 140, bow(100, 54, 1.2, '#b9dcf5', '#93c5ea')),
  S('star', 'Ngôi sao', 'deco', 180, 176, `
    <path fill="#ffdf6b" stroke-width="6" d="M90 12Q96 12 100 22L116 56 152 60Q172 62 160 78L134 104 142 142Q144 160 128 152L90 132 52 152Q36 160 38 142L46 104 20 78Q8 62 28 60L64 56 80 22Q84 12 90 12Z"/>
    ${eyes(90, 86, 20, 6)}${cheeks(90, 98, 36, '#ffab87', 9)}${smile(90, 92, 6)}`),
  S('sparkle', 'Lấp lánh', 'deco', 170, 170, `<g fill="#fff3b8"><path d="M70 20Q76 74 128 82 76 90 70 146 64 90 12 82 64 74 70 20Z"/><path d="M134 14Q137 34 156 38 137 42 134 62 131 42 112 38 131 34 134 14Z"/><path d="M130 108Q133 126 150 130 133 134 130 152 127 134 110 130 127 126 130 108Z"/></g>`),
  S('cloud', 'Mây', 'deco', 220, 140, `
    <path fill="#fff" d="M52 124C20 124 8 104 14 86 20 70 36 66 46 68 46 36 84 18 112 36 134 18 172 34 170 66 194 62 212 80 206 102 202 118 186 124 170 124Z"/>
    ${happy(110, 84, 26, 9)}${cheeks(110, 100, 44, '#ffc2cf', 11)}${smile(110, 92, 6)}`),
  S('rainbow', 'Cầu vồng', 'deco', 230, 150, `
    <g stroke-linecap="butt"><path stroke="${INK}" stroke-width="66" d="M46 118A69 69 0 0 1 184 118"/>
    <path stroke="#ff9db3" stroke-width="16" d="M23 118A92 92 0 0 1 207 118"/><path stroke="#ffd98a" stroke-width="15" d="M38 118A77 77 0 0 1 192 118"/><path stroke="#b5e0b0" stroke-width="15" d="M53 118A62 62 0 0 1 177 118"/><path stroke="#b9dcf5" stroke-width="14" d="M66 118A49 49 0 0 1 164 118"/></g>
    <path fill="#fff" d="M22 138C6 138 2 118 16 112 18 98 40 94 48 106 62 100 76 112 70 126 68 134 62 138 56 138ZM174 138C158 138 154 118 168 112 170 98 192 94 200 106 214 100 228 112 222 126 220 134 214 138 208 138Z"/>`),
  S('daisy', 'Cúc trắng', 'deco', 170, 170, flower(85, 85, 74, '#fff', '#ffd45e', 7)),
  S('tulip', 'Tulip', 'deco', 140, 200, `
    <path stroke="#7db98a" stroke-width="9" d="M70 90V188"/><path fill="#a8d8a8" d="M70 178C30 176 20 142 24 122 52 128 68 150 70 178ZM70 178C110 176 120 142 116 122 88 128 72 150 70 178Z"/>
    <path fill="#ff9db3" d="M26 26C36 28 44 36 48 44 52 28 60 18 70 12 80 18 88 28 92 44 96 36 104 28 114 26 122 66 108 104 70 104 32 104 18 66 26 26Z"/><path stroke-width="4" d="M48 44Q48 64 56 76M92 44Q92 64 84 76"/>`),
  S('speech', 'Bong bóng tim', 'deco', 200, 170, `<path fill="#fff" d="M34 14H166Q188 14 188 36V100Q188 122 166 122H92L58 156 60 122H34Q12 122 12 100V36Q12 14 34 14Z"/>${heart(62, 70, .62, '#ff6f8c')}${heart(100, 70, .62, '#ff9db3')}${heart(138, 70, .62, '#ffd45e')}`),
  S('tape', 'Băng dán', 'deco', 260, 70, `
    <g stroke="none"><path fill="#ffc9d6" d="M8 8L16 14 8 20 16 26 8 32 16 38 8 44 16 50 8 56V62H252V56L244 50 252 44 244 38 252 32 244 26 252 20 244 14 252 8Z" opacity=".92"/>
    <g fill="#fff">${Array.from({ length: 11 }, (_, i) => `<circle cx="${30 + i * 20}" cy="${i % 2 ? 24 : 46}" r="5"/>`).join('')}</g></g>`, { outline: false }),
];

const SCALE = 3;
const cache = new Map();

export const svgUrl = (sticker) => sticker.src ?? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sticker.svg)}`;

/** Vẽ viền trắng quanh hình rồi đặt hình lên trên. */
export function dieCut(src, border) {
  const w = src.width + border * 2, h = src.height + border * 2;
  const mask = Object.assign(document.createElement('canvas'), { width: src.width, height: src.height });
  const m = mask.getContext('2d');
  m.drawImage(src, 0, 0);
  m.globalCompositeOperation = 'source-in';
  m.fillStyle = '#fff';
  m.fillRect(0, 0, mask.width, mask.height);
  const out = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const c = out.getContext('2d');
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    c.drawImage(mask, border + Math.cos(a) * border * .85, border + Math.sin(a) * border * .85);
  }
  c.drawImage(src, border, border);
  return out;
}

export function loadSticker(id) {
  if (!cache.has(id)) {
    const def = STICKERS.find((s) => s.id === id);
    if (!def) return Promise.reject(new Error(`Không có sticker ${id}`));
    cache.set(id, (async () => {
      const img = new Image();
      img.src = svgUrl(def);
      await img.decode();
      const canvas = Object.assign(document.createElement('canvas'), { width: def.w * SCALE, height: def.h * SCALE });
      if (def.src) {
        // Logo luôn nằm trên nền trắng, giữ đúng tỉ lệ và màu gốc.
        const c = canvas.getContext('2d'), pad = 16 * SCALE, w = canvas.width - pad * 2, h = w * img.height / img.width;
        c.imageSmoothingQuality = 'high';
        c.fillStyle = '#fff';
        c.beginPath(); c.roundRect(0, 0, canvas.width, canvas.height, 26 * SCALE); c.fill();
        c.drawImage(img, pad, (canvas.height - h) / 2, w, h);
        return canvas;
      }
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      return def.outline ? dieCut(canvas, 7 * SCALE) : canvas;
    })());
  }
  return cache.get(id);
}

export const loadAllStickers = () => Promise.all(STICKERS.map((s) => loadSticker(s.id)));

export const TEXT_COLORS = ['#e0466a', '#5b3836', '#f08a3c', '#4f9a63', '#3f86bd', '#8a63b8'];
export const TEXT_PRESETS = ['사랑해', '최고야!', '화이팅!', '우리 둘이', '헤헤', 'Yêu lắm', 'Xinh xỉu', 'Bạn thân', 'BFF', 'Best day'];

const textCache = new Map();
export async function loadText(text, color) {
  const key = `${color}|${text}`;
  if (!textCache.has(key)) {
    const font = '700 220px Dongle';
    await document.fonts.load(font, text).catch(() => {});
    const probe = document.createElement('canvas').getContext('2d');
    probe.font = font;
    const box = probe.measureText(text);
    const pad = 12;
    const left = Math.ceil(box.actualBoundingBoxLeft) + pad, up = Math.ceil(box.actualBoundingBoxAscent) + pad;
    const canvas = Object.assign(document.createElement('canvas'), {
      width: left + Math.ceil(box.actualBoundingBoxRight) + pad,
      height: up + Math.ceil(box.actualBoundingBoxDescent) + pad,
    });
    const c = canvas.getContext('2d');
    c.font = font;
    c.fillStyle = color;
    c.fillText(text, left, up);
    textCache.set(key, dieCut(canvas, 20));
  }
  return textCache.get(key);
}
