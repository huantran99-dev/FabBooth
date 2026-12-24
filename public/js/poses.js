// Bộ dáng chụp gợi ý, vẽ bằng SVG. Khung hình chỉ thấy nửa người trên nên dáng nào cũng dùng tay và đầu.
import { INK, cheeks, eyes, happy, heart, smile } from './draw.js';

const SKIN = '#ffe3cf', HAIR = ['#6b4a45', '#4a3a48', '#9a6243'], SHIRT = ['#7fb2f0', '#ff9db3', '#8fd3a0'];
const thick = (d, color, w) => `<path d="${d}" stroke="${INK}" stroke-width="${w + 8}"/><path d="${d}" stroke="${color}" stroke-width="${w}"/>`;
const at = (x, y, deg, len) => [x + Math.sin(deg * Math.PI / 180) * len, y - Math.cos(deg * Math.PI / 180) * len];

/** Bàn tay: v (hai ngón), open (xòe), heart (tim ngón tay), point (chỉ), fist (nắm). deg: hướng ngón tay, 0 là chỉ lên. */
function hand(x, y, kind = 'fist', deg = 0) {
  const spread = { v: [-17, 17], open: [-48, -16, 16, 48], point: [0] }[kind] ?? [], len = kind === 'open' ? 15 : 22;
  const fingers = spread.map((a) => { const [fx, fy] = at(x, y, deg + a, len); return `M${x} ${y}L${fx.toFixed(1)} ${fy.toFixed(1)}`; }).join('');
  const palm = `<circle cx="${x}" cy="${y}" r="9.5" fill="${SKIN}" stroke-width="4"/>`;
  if (kind === 'heart') { const [hx, hy] = at(x, y, deg, 24); return `${palm}${heart(+hx.toFixed(1), +hy.toFixed(1), .3, '#ff6f8c')}`; }
  return fingers ? `<path d="${fingers}" stroke="${INK}" stroke-width="12"/>${palm}<path d="${fingers}" stroke="${SKIN}" stroke-width="5"/>` : palm;
}

const HAIR_BACK = {
  bob: (c) => `<path fill="${c}" d="M-37-36C-42 0-36 10-26 7L26 7C36 10 42 0 37-36Z"/>`,
  bun: (c) => `<circle cx="0" cy="-72" r="14" fill="${c}"/>`,
  short: () => '',
};
const HAIR_FRONT = {
  bob: (c) => `<path fill="${c}" d="M-34-26C-40-84 40-84 34-26 24-34 18-44 14-52 4-40-18-34-34-26Z"/>`,
  bun: (c) => `<path fill="${c}" d="M-33-34C-34-78 34-78 33-34 20-52-20-52-33-34Z"/>`,
  short: (c) => `<path fill="${c}" d="M-34-28C-42-80 0-80 6-72 32-76 40-48 34-28 28-36 24-44 22-50 8-42-10-44-22-50-24-40-28-34-34-28Z"/>`,
};

/**
 * Một người, gốc tọa độ ở cổ. arms: [khuỷu x, y, bàn tay x, y, kiểu tay, hướng, 'sau' nếu nằm sau đầu], tay trái rồi tay phải.
 * tilt: nghiêng đầu, face: smile, happy hoặc wink.
 */
function person(x, y, { s = 1, look = 0, hair = 'short', tilt = 0, face = 'smile', arms = [], lean = 0 } = {}) {
  const shirt = SHIRT[look], color = HAIR[look];
  const drawn = arms.map((a, i) => {
    if (!a) return ['', ''];
    const [ex, ey, hx, hy, kind, deg, back] = a, sx = i ? 27 : -27;
    const svg = thick(`M${sx} 20L${ex} ${ey}L${hx} ${hy}`, shirt, 14) + hand(hx, hy, kind, deg);
    return back ? [svg, ''] : ['', svg];
  });
  const eye = face === 'happy' ? happy(0, -28, 13, 6) : face === 'wink' ? happy(0, -28, 13, 6).split('/>')[0] + '/>' + eyes(13, -28, 0, 4).split('/>').slice(0, 2).join('/>') + '/>' : eyes(0, -28, 13, 4);
  return `<g transform="translate(${x} ${y}) rotate(${lean}) scale(${s})">${drawn.map((d) => d[0]).join('')}
    <g transform="rotate(${tilt})">${HAIR_BACK[hair](color)}</g>
    <path fill="${SKIN}" stroke-width="4" d="M-10-8V10H10V-8Z"/><path fill="${shirt}" d="M-14 6C-38 10-44 26-46 230H46C44 26 38 10 14 6Q0 18-14 6Z"/>
    <g transform="rotate(${tilt})"><path fill="${SKIN}" d="M0-64C24-64 34-48 33-30 32-8 16 0 0 0-16 0-32-8-33-30-34-48-24-64 0-64Z"/>${eye}${cheeks(0, -18, 21, '#ffadb9', 6)}${smile(0, -20, 5)}${HAIR_FRONT[hair](color)}</g>
    ${drawn.map((d) => d[1]).join('')}</g>`;
}
const scene = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><g stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">${body}</g></svg>`;
/** months: chỉ gợi ý trong các tháng này, không ghi là quanh năm. */
const P = (id, people, name, tip, body, months) => ({ id, people, name, tip, months, svg: scene(body) });

export const PEOPLE = [{ n: 1, name: '1 người' }, { n: 2, name: '2 người' }, { n: 3, name: 'Nhóm' }];

export const POSES = [
  // Một người
  P('v-ma', 1, 'Chữ V bên má', 'Giơ hai ngón tay sát má, nghiêng đầu về phía tay.', person(100, 110, { s: 1.25, hair: 'bob', look: 1, tilt: 8, face: 'wink', arms: [null, [58, 44, 45, -8, 'v', -14]] })),
  P('tim-tay', 1, 'Tim ngón tay', 'Bắt chéo ngón cái và ngón trỏ, đưa ra trước ngực.', person(100, 110, { s: 1.25, tilt: -5, arms: [null, [56, 50, 44, 8, 'heart', 0]] })),
  P('tim-dau', 1, 'Tim trên đầu', 'Vòng hai tay lên đỉnh đầu thành trái tim lớn.', person(100, 132, { s: 1.12, hair: 'bun', look: 2, face: 'happy', arms: [[-66, -46, -9, -98, 'fist', 0, 1], [66, -46, 9, -98, 'fist', 0, 1]] })),
  P('om-ma', 1, 'Ôm má', 'Áp hai tay lên má, chúm môi hoặc cười thật tươi.', person(100, 110, { s: 1.25, hair: 'bob', look: 1, face: 'happy', arms: [[-52, 48, -31, 3, 'open', 4], [52, 48, 31, 3, 'open', -4]] })),
  P('chong-cam', 1, 'Chống cằm', 'Tựa cằm lên tay, mắt nhìn thẳng vào camera.', person(100, 106, { s: 1.25, look: 0, tilt: -8, arms: [[-26, 64, 32, 52], [34, 56, 10, 6]] })),
  P('khoanh-tay', 1, 'Khoanh tay ngầu', 'Khoanh tay trước ngực, hơi hất cằm lên.', person(100, 104, { s: 1.25, look: 2, tilt: 4, arms: [[-42, 58, 22, 48], [42, 58, -22, 62]] })),
  P('vay-tay', 1, 'Vẫy chào', 'Giơ cao một tay vẫy, như gặp lại bạn cũ.', person(94, 112, { s: 1.2, look: 0, face: 'happy', tilt: -6, arms: [null, [62, 14, 60, -44, 'open', 8]] })),
  P('tai-tho', 1, 'Tai thỏ', 'Hai tay làm chữ V đặt trên đầu, giả làm thỏ.', person(100, 130, { s: 1.15, hair: 'bob', look: 1, face: 'happy', arms: [[-64, -20, -26, -68, 'v', -8], [64, -20, 26, -68, 'v', 8]] })),
  P('chien-thang', 1, 'Chiến thắng', 'Giơ hai nắm tay lên cao, hét “Yeah!”.', person(100, 122, { s: 1.15, look: 2, face: 'happy', arms: [[-60, 6, -56, -58], [60, 6, 56, -58]] })),
  P('drone', 1, 'Drone cất cánh', 'Dang rộng hai tay, nghiêng người như drone đang bay.', person(100, 112, { look: 0, face: 'happy', lean: -9, arms: [[-48, 20, -66, 18, 'open', -90], [48, 20, 66, 18, 'open', 90]] })),
  P('robot', 1, 'Robot FabLab', 'Một tay gập lên, một tay gập xuống, đứng cứng đơ như robot.', person(100, 108, { s: 1.15, look: 2, arms: [[-66, 22, -66, -26, 'open', 0], [66, 22, 66, 66, 'open', 180]] })),
  P('chuc-tet', 1, 'Chúc Tết', 'Nắm hai tay trước ngực, hơi cúi đầu chúc năm mới.', person(100, 118, { s: 1.15, hair: 'bun', look: 1, face: 'happy', tilt: 5, arms: [[-48, 56, -6, 34], [48, 56, 7, 32]] }), [12, 1, 2]),
  P('tuan-loc', 1, 'Tuần lộc Noel', 'Xòe hai bàn tay cạnh đầu làm sừng tuần lộc.', person(100, 122, { s: 1.2, look: 0, face: 'wink', arms: [[-62, 4, -42, -56, 'open', -16], [62, 4, 42, -56, 'open', 16]] }), [11, 12]),

  // Hai người
  P('tim-doi', 2, 'Tim lớn đôi', 'Mỗi bạn một tay, chụm lại thành trái tim trên đầu.', person(52, 138, { look: 0, tilt: 6, arms: [null, [30, -62, 47, -86, 'fist', 0, 1]] }) + person(148, 138, { hair: 'bob', look: 1, tilt: -6, arms: [[-30, -62, -47, -86, 'fist', 0, 1], null] }) + heart(100, 26, .5, '#ff6f8c')),
  P('tua-dau', 2, 'Tựa đầu', 'Nghiêng đầu chạm nhau, cười nhẹ.', person(62, 118, { look: 0, tilt: 13, face: 'happy' }) + person(138, 118, { hair: 'bob', look: 1, tilt: -13, face: 'happy' }) + heart(100, 28, .4, '#ff6f8c')),
  P('lung-tua-lung', 2, 'Lưng tựa lưng', 'Đứng quay lưng vào nhau, khoanh tay thật ngầu.', person(56, 112, { look: 2, tilt: -7, lean: 4, arms: [[-40, 58, 14, 50], [36, 60, -22, 62]] }) + person(144, 112, { hair: 'bun', look: 1, tilt: 7, lean: -4, arms: [[-36, 60, 22, 62], [40, 58, -14, 50]] })),
  P('v-doi', 2, 'Cùng chữ V', 'Đứng sát nhau, mỗi bạn giơ một chữ V ra phía ngoài.', person(66, 118, { look: 0, tilt: 5, arms: [[-48, 36, -42, -14, 'v', -10], null] }) + person(134, 118, { hair: 'bob', look: 1, tilt: -5, face: 'wink', arms: [null, [48, 36, 42, -14, 'v', 10]] })),
  P('tai-tho-doi', 2, 'Gắn tai thỏ', 'Lén giơ chữ V sau đầu bạn mình.', person(62, 122, { look: 2, face: 'wink', tilt: -4, arms: [null, [38, -44, 78, -74, 'v', 0, 1]] }) + person(140, 128, { hair: 'bob', look: 1 })),
  P('dap-tay', 2, 'Đập tay', 'Đập tay với nhau ngang tầm đầu, nhìn vào camera.', person(38, 130, { s: .9, look: 0, face: 'happy', arms: [null, [48, 8, 57, -58, 'open', 0]] }) + person(162, 130, { s: .9, hair: 'bun', look: 2, face: 'happy', arms: [[-48, 8, -57, -58, 'open', 0], null] })),
  P('tim-ngon-doi', 2, 'Tim ngón đôi', 'Cả hai cùng bắn tim ngón tay về phía camera.', person(56, 114, { look: 1, hair: 'bun', tilt: 4, arms: [[-42, 58, -20, 22, 'heart', -6], null] }) + person(144, 114, { look: 0, tilt: -4, arms: [null, [42, 58, 20, 22, 'heart', 6]] })),
  P('chi-nhau', 2, 'Chỉ vào nhau', 'Mỗi bạn chỉ vào người kia: “Tại bạn này đó!”.', person(50, 114, { look: 2, tilt: -4, face: 'wink', arms: [null, [30, 62, 38, 34, 'point', 40]] }) + person(150, 114, { hair: 'bob', look: 1, tilt: 4, arms: [[-30, 62, -38, 58, 'point', -40], null] })),

  // Nhóm
  P('khoac-vai', 3, 'Khoác vai', 'Đứng sát vào nhau, khoác vai và cùng cười.', person(44, 116, { s: .85, look: 2, tilt: 6 }) + person(156, 116, { s: .85, look: 1, hair: 'bun', tilt: -6 }) + person(100, 108, { s: .9, look: 0, face: 'happy', arms: [[-46, 26, -72, 32], [46, 26, 72, 32]] })),
  P('cung-gio-tay', 3, 'Cùng giơ tay', 'Tất cả giơ tay thật cao, ai cũng hét to.', person(48, 136, { s: .8, look: 1, hair: 'bob', face: 'happy', arms: [[-40, -18, -36, -84, 'open', -8], null] }) + person(152, 136, { s: .8, look: 2, face: 'happy', arms: [null, [40, -18, 36, -84, 'open', 8]] }) + person(100, 128, { s: .88, look: 0, face: 'happy', arms: [[-50, -6, -42, -86, 'open', -6], [50, -6, 42, -86, 'open', 6]] })),
  P('thap-dau', 3, 'Xếp tháp', 'Bạn thấp đứng trước, các bạn khác ló đầu phía sau.', person(66, 82, { s: .82, look: 2, tilt: -8 }) + person(134, 82, { s: .82, look: 1, hair: 'bun', tilt: 8 }) + person(100, 142, { s: .95, look: 0, hair: 'bob', face: 'happy', arms: [[-50, 34, -40, -10, 'v', -10], [50, 34, 40, -10, 'v', 10]] })),
  P('ngoi-sao', 3, 'Ngôi sao chữ V', 'Mỗi bạn góp một chữ V, chụm đầu ngón tay vào giữa.', person(100, 74, { s: .8, look: 0, face: 'happy', arms: [null, [46, 52, 2, 50, 'v', 180]] }) + person(42, 100, { s: .8, look: 1, hair: 'bob', tilt: 6, arms: [null, [26, 78, 44, 66, 'v', 72]] }) + person(158, 100, { s: .8, look: 2, tilt: -6, arms: [[-26, 78, -44, 66, 'v', -72], null] })),
  P('nhin-drone', 3, 'Nhìn drone bay', 'Cả nhóm cùng chỉ và ngước nhìn lên góc trên.', person(42, 132, { s: .82, look: 2, tilt: 10, arms: [null, [40, -10, 34, -72, 'point', 30]] }) + person(150, 136, { s: .82, look: 1, hair: 'bun', tilt: 10, face: 'happy' }) + person(98, 128, { s: .86, look: 0, hair: 'bob', tilt: 10, arms: [null, [48, -8, 48, -72, 'point', 30]] }) + `<g stroke-width="4" transform="translate(-12 0)"><path d="M160 34L142 26M172 34L190 26"/><ellipse cx="142" cy="22" rx="12" ry="4" fill="#ffb3b5"/><ellipse cx="190" cy="22" rx="12" ry="4" fill="#a8ecc4"/><rect x="154" y="26" width="24" height="17" rx="8" fill="#5b74d6"/></g>`),
  P('tim-ca-nhom', 3, 'Cả nhóm bắn tim', 'Mỗi bạn một kiểu tim, bạn ở giữa làm tim trên đầu.', person(40, 128, { s: .8, look: 1, hair: 'bun', tilt: -5, arms: [[-36, 52, -18, 26, 'heart', 0], null] }) + person(160, 128, { s: .8, look: 2, tilt: 5, arms: [null, [36, 52, 18, 26, 'heart', 0]] }) + person(100, 122, { s: .85, look: 0, hair: 'bob', face: 'happy', arms: [[-58, -44, -9, -96, 'fist', 0, 1], [58, -44, 9, -96, 'fist', 0, 1]] })),
];

export const posesFor = (people, month) => POSES.filter((p) => p.people === people && (!p.months || p.months.includes(month)));
