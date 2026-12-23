// Bộ hình FabLab: robot linh vật, drone, máy in 3D, xe mBot… vẽ khối bóng, không viền đen.
// mark: [tâm x, tâm y, bề ngang] là chỗ gắn biểu tượng EIU FabLab lên thân hình.

const lin = (id, a, b, x2 = 0) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const DEFS = [
  lin('white', '#ffffff', '#cfdff2'), lin('blue', '#5b74d6', '#2b3a8c'), lin('sky', '#62c6f5', '#1c76c6'), lin('dark', '#1f5488', '#0a2744'),
  lin('red', '#f4575c', '#b81a21'), lin('green', '#37c874', '#0f8340'), lin('gold', '#ffe07a', '#eda821'), lin('orange', '#ffb057', '#ee6c1f'),
  lin('tyre', '#4b5768', '#1b232e'), lin('steel', '#eef3f8', '#94a5b9'), lin('teal', '#25bfa8', '#0c7f76'), lin('navy', '#1d5a90', '#0c3355'),
].join('');
export const art = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w * 3}" height="${h * 3}"><defs>${DEFS}</defs><g stroke-linecap="round" stroke-linejoin="round" fill="none">${body}</g></svg>`;

export const box = (x, y, w, h, r, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`;
export const dot = (x, y, r, fill, extra = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
export const oval = (x, y, rx, ry, fill, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
export const line = (d, color, w, extra = '') => `<path d="${d}" stroke="${color}" stroke-width="${w}" ${extra}/>`;
export const gloss = (d, w = 7) => line(d, '#fff', w, 'opacity=".6"');
/** Mặt cười phát sáng trên màn hình tối. */
const face = (x, y, gap, r) => [-1, 1].map((s) => oval(x + s * gap, y, r, r * 1.3, '#7df0ff') + dot(x + s * gap + r * .35, y - r * .5, r * .34, '#fff')
  + oval(x + s * (gap + r * 1.55), y + r * 1.5, r * .62, r * .4, '#ff8fb0')).join('') + line(`M${x - r * .8} ${y + r * .95}q${r * .8} ${r * .9} ${r * 1.6} 0`, '#7df0ff', r * .36);
const star = (x, y, r, fill) => `<path fill="${fill}" stroke="${fill}" stroke-width="${r * .3}" d="${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? r * .5 : r; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * d).toFixed(1)} ${(y + Math.sin(a) * d).toFixed(1)}`; }).join('')}Z"/>`;
export const mirror = (w, body) => body + `<g transform="translate(${w} 0) scale(-1 1)">${body}</g>`;

const A = (id, name, w, h, body, mark) => ({ id, name, group: 'lab', w, h, body, svg: art(w, h, body), outline: true, mark });

/** Máy in 3D, print là món đồ đang in, đứng trên bàn in ở y = 196. */
export const printer = (print) => `
    ${box(78, 8, 84, 40, 12, 'url(#orange)')}${line('M96 12V44M112 12V44M128 12V44M144 12V44', '#c9500f', 3, 'opacity=".5"')}${box(68, 4, 16, 46, 8, 'url(#white)')}${box(156, 4, 16, 46, 8, 'url(#white)')}
    ${box(44, 60, 152, 150, 8, '#e6f2ff')}${line('M60 196L150 80M96 196L186 80', '#fff', 10, 'opacity=".8"')}
    ${box(26, 40, 188, 36, 16, 'url(#blue)')}${box(26, 48, 30, 170, 13, 'url(#blue)')}${box(184, 48, 30, 170, 13, 'url(#blue)')}
    ${box(54, 100, 132, 12, 6, 'url(#steel)')}<path fill="#56667c" d="M106 126H134L126 146H114Z"/>${box(92, 84, 56, 46, 13, 'url(#red)')}${gloss('M103 96h14', 6)}
    ${print}
    ${box(58, 196, 124, 13, 6, 'url(#green)')}${box(16, 206, 208, 64, 22, 'url(#blue)')}${gloss('M36 219h22', 6)}
    ${box(42, 220, 92, 38, 15, 'url(#dark)')}${face(88, 235, 17, 7)}`;

export const LAB_ART = [
  A('robot', 'Robot FabLab', 268, 300, `
    ${line('M120 42V20', '#7f93ab', 8)}${dot(120, 17, 13, 'url(#red)')}
    ${box(20, 78, 30, 48, 14, 'url(#green)')}${box(190, 78, 30, 48, 14, 'url(#red)')}
    ${line('M168 190Q226 194 236 158', 'url(#blue)', 26)}${dot(238, 144, 19, 'url(#white)')}
    ${line('M72 188Q40 200 38 226', 'url(#blue)', 26)}${dot(38, 236, 19, 'url(#white)')}
    ${box(80, 238, 34, 40, 8, 'url(#steel)')}${box(126, 238, 34, 40, 8, 'url(#steel)')}${box(66, 262, 50, 30, 15, 'url(#blue)')}${box(124, 262, 50, 30, 15, 'url(#blue)')}
    ${box(62, 158, 116, 96, 38, 'url(#white)')}<path fill="url(#blue)" d="M62 222H178Q174 254 140 254H100Q66 254 62 222Z"/>
    ${box(34, 38, 172, 128, 56, 'url(#white)')}${box(52, 60, 136, 84, 40, 'url(#dark)')}${gloss('M72 78q10-8 24-8')}${face(120, 96, 27, 13)}`, [120, 192, 50]),
  A('drone', 'Drone', 320, 200, `
    ${line('M160 100L104 46M160 100L216 46', '#28407f', 11)}${oval(102, 38, 44, 12, '#8fd3f7', 'fill-opacity=".75" stroke="#3f9fdd" stroke-width="6"')}${oval(218, 38, 44, 12, '#8fd3f7', 'fill-opacity=".75" stroke="#3f9fdd" stroke-width="6"')}
    ${line('M122 146L108 180M198 146L212 180M92 182H124M196 182H228', '#28407f', 10)}
    ${line('M160 112L58 82M160 112L262 82', 'url(#blue)', 18)}
    ${box(48, 60, 20, 34, 8, 'url(#tyre)')}${box(252, 60, 20, 34, 8, 'url(#tyre)')}
    ${oval(58, 60, 52, 16, '#ffb3b5', 'fill-opacity=".8" stroke="#cd2027" stroke-width="8"')}${oval(262, 60, 52, 16, '#a8ecc4', 'fill-opacity=".8" stroke="#139b49" stroke-width="8"')}
    <path fill="url(#blue)" d="M160 62C206 62 232 88 230 116 228 148 200 162 160 162 120 162 92 148 90 116 88 88 114 62 160 62Z"/>${gloss('M112 88q10-12 26-15')}
    ${box(108, 98, 104, 50, 25, 'url(#dark)')}${face(160, 118, 21, 9)}`, [160, 81, 26]),
  A('printer', 'Máy in 3D', 240, 280, printer(`${star(120, 174, 21, '#ffc93c')}${dot(114, 172, 2.6, '#5b3836')}${dot(126, 172, 2.6, '#5b3836')}${line('M116 178q4 4 8 0', '#5b3836', 2.4)}`), [180, 239, 42]),
  A('mbot', 'Xe mBot', 280, 230, `
    ${line('M216 92V22', '#8397ae', 7)}${box(216, 12, 58, 50, 9, '#fff', 'stroke="#1c76c6" stroke-width="5"')}
    ${mirror(270, box(10, 100, 52, 112, 22, 'url(#tyre)') + line('M12 124H58M12 146H58M12 168H58M12 190H58', '#0f151c', 4, 'opacity=".55"') + box(46, 128, 18, 56, 8, 'url(#gold)'))}
    ${dot(135, 200, 17, 'url(#steel)')}${line('M98 66q-24-22-34 14M170 66q22-26 34 16', '#cd2027', 6)}${line('M108 66q-24-30-52 18', '#20262e', 5)}
    ${box(76, 50, 118, 44, 11, 'url(#teal)')}${dot(96, 66, 7, '#ff5b61')}${dot(116, 66, 7, '#ffd54a')}${box(134, 57, 40, 18, 5, '#eef3f8')}
    ${box(50, 82, 170, 108, 30, 'url(#sky)')}${gloss('M68 104q4-10 16-12')}${box(90, 178, 90, 18, 9, '#175f9f')}
    ${box(66, 98, 138, 66, 32, 'url(#dark)')}
    ${[103, 167].map((x) => dot(x, 131, 27, 'url(#steel)') + dot(x, 131, 20, '#101c2b') + dot(x, 131, 12, '#2f8fd8') + dot(x + 6, 124, 6, '#fff')).join('')}${line('M126 152q9 8 18 0', '#7df0ff', 5)}`, [246, 37, 40]),
  A('spool', 'Cuộn nhựa in 3D', 220, 200, `
    ${line('M168 122Q214 128 204 160 194 188 166 178', '#ee6c1f', 9)}${dot(100, 100, 90, 'url(#white)')}${dot(100, 100, 73, 'url(#orange)')}
    ${[64, 55, 46].map((r) => dot(100, 100, r, 'none', 'stroke="#d95a14" stroke-width="3" opacity=".5"')).join('')}${dot(100, 100, 38, 'url(#white)')}${gloss('M46 70q10-22 32-30', 8)}`, [100, 100, 54]),
  A('controller', 'Tay điều khiển', 260, 200, `
    ${line('M130 56V24', '#7f93ab', 9)}${dot(130, 20, 13, 'url(#blue)')}
    <path fill="url(#white)" d="M66 50H194Q236 50 246 104 256 172 220 180 198 184 178 156H82Q62 184 40 180 4 172 14 104 24 50 66 50Z"/>${gloss('M40 84q8-18 24-20')}
    ${dot(72, 106, 30, 'url(#dark)')}${dot(72, 102, 18, 'url(#red)')}${dot(188, 106, 30, 'url(#dark)')}${dot(188, 102, 18, 'url(#green)')}
    ${dot(66, 96, 5, '#fff', 'opacity=".6"')}${dot(182, 96, 5, '#fff', 'opacity=".6"')}${dot(118, 72, 6, '#ffc93c')}${dot(142, 72, 6, '#62c6f5')}`, [130, 118, 44]),
  A('droneball', 'Bóng drone', 220, 220, `
    ${dot(110, 110, 98, '#dff1ff')}${line('M110 110L66 78M110 110L154 78', '#28407f', 9)}${oval(62, 74, 32, 9, '#ffb3b5', 'stroke="#cd2027" stroke-width="5"')}${oval(158, 74, 32, 9, '#a8ecc4', 'stroke="#139b49" stroke-width="5"')}
    ${oval(110, 116, 46, 34, 'url(#blue)')}${box(78, 102, 64, 32, 16, 'url(#dark)')}${face(110, 114, 13, 5.5)}
    ${dot(110, 110, 98, 'none', 'stroke="url(#sky)" stroke-width="13"')}
    ${line('M110 14L74 40 36 46M110 14L146 40 184 46M74 40H146M74 40L40 84 14 100M146 40L180 84 206 100M40 84V140L22 150M180 84V140L198 150M40 140L78 178V204M180 140L142 178V204M78 178H142', 'url(#sky)', 8)}${gloss('M34 62q14-24 36-34', 7)}`),
  A('board', 'Mạch điện tử', 240, 180, `
    ${box(12, 16, 216, 148, 20, 'url(#teal)')}${line('M60 60H88M60 78H88M60 116H84V130M172 78H200V60M172 96H206M120 122V136H150', '#8df0dc', 5, 'opacity=".75"')}
    ${box(66, 24, 144, 18, 5, '#17324a')}${box(66, 140, 144, 18, 5, '#17324a')}${Array.from({ length: 8 }, (_, i) => dot(77 + i * 17.4, 33, 4, '#ffd54a') + dot(77 + i * 17.4, 149, 4, '#ffd54a')).join('')}
    ${box(2, 52, 48, 42, 7, 'url(#steel)')}${box(4, 112, 40, 28, 7, '#1b232e')}${box(84, 58, 96, 66, 14, 'url(#dark)')}${face(132, 86, 21, 9)}
    ${dot(204, 60, 8, '#ff5b61')}${dot(206, 118, 8, '#ffd54a')}`),
  A('gradcap', 'Mũ tốt nghiệp', 250, 180, `
    <path fill="url(#navy)" d="M64 84V130Q125 166 186 130V84Z"/><path fill="#1a5488" d="M125 18L236 70 125 122 14 70Z"/><path fill="#134169" d="M14 70L125 122 236 70V79L125 131 14 79Z"/>${gloss('M58 66L112 41', 6)}
    ${line('M125 70L212 88V122', '#e9b949', 7)}${dot(125, 70, 9, 'url(#gold)')}<path fill="url(#gold)" d="M203 120H221L228 158H196Z"/>`),
];
