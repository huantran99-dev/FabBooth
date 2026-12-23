// Sticker theo mùa: Giáng sinh và Tết. Gồm hình FabLab mặc đồ lễ (vẽ khối bóng) và sticker viền nâu.
import { INK, S, bow, cheeks, eyes, flower, happy, mouth, shine, smile } from './draw.js';
import { LAB_ART, art, box, dot, gloss, line, mirror, oval, printer } from './labart.js';

/** Mặc đồ lễ cho hình FabLab: behind nằm sau, front nằm trước, [dx, dy] là chỗ đặt hình gốc. */
const dress = (base, id, name, group, w, h, [dx, dy], front, behind = '') => {
  const { body, mark } = LAB_ART.find((a) => a.id === base);
  return { id, name, group, w, h, outline: true, mark: mark && [mark[0] + dx, mark[1] + dy, mark[2]], svg: art(w, h, `${behind}<g transform="translate(${dx} ${dy})">${body}</g>${front}`) };
};
const print = (id, name, group, item) => ({ id, name, group, w: 240, h: 280, outline: true, mark: [180, 239, 42], svg: art(240, 280, printer(item)) });

/** Bông năm cánh không viền, dùng trên hình FabLab. */
const bloom = (x, y, r, petal, core) => Array.from({ length: 5 }, (_, i) => { const a = i * Math.PI * .4 - Math.PI / 2; return dot((x + Math.cos(a) * r * .58).toFixed(1), (y + Math.sin(a) * r * .58).toFixed(1), r * .46, petal); }).join('') + dot(x, y, r * .3, core);
/** Cành hoa Tết. */
const branch = (petal, light, core) => `
  <path stroke="${INK}" stroke-width="17" d="M22 176C70 150 92 118 116 84 134 58 160 40 200 28M94 114C78 92 70 72 72 46M128 70C156 84 176 88 200 86"/><path stroke="#a8734f" stroke-width="8" d="M22 176C70 150 92 118 116 84 134 58 160 40 200 28M94 114C78 92 70 72 72 46M128 70C156 84 176 88 200 86"/>
  <g fill="#9ad08f" stroke-width="4"><path d="M54 154q-24-2-30-22q24-2 30 22ZM150 50q-6-22 10-34q14 18-10 34Z"/></g>
  ${flower(72, 48, 32, petal, core)}${flower(120, 92, 38, light, core)}${flower(182, 90, 28, petal, core)}${flower(186, 34, 30, light, core)}${flower(64, 128, 24, light, core)}`;

export const HOLIDAY_ART = [
  // Giáng sinh
  dress('robot', 'robot-noel', 'Robot đội mũ Noel', 'noel', 268, 340, [0, 40], `
    <path fill="url(#red)" d="M46 88C52 36 92 4 138 8 184 12 212 40 214 76 200 66 188 66 178 72 186 78 192 84 194 90Z"/>${gloss('M78 58q14-26 40-32')}${box(30, 74, 180, 34, 17, 'url(#white)')}${dot(220, 92, 21, 'url(#white)', 'stroke="#b4c8e0" stroke-width="3"')}
    ${box(66, 196, 108, 22, 11, 'url(#red)')}${box(148, 204, 24, 48, 9, 'url(#red)')}${line('M151 240H169', '#fff', 6)}`),
  dress('drone', 'drone-noel', 'Drone chở quà', 'noel', 320, 290, [0, 0], `
    ${box(112, 194, 96, 84, 11, 'url(#red)')}${box(104, 182, 112, 28, 9, 'url(#red)')}${box(150, 182, 20, 96, 2, 'url(#gold)')}${box(104, 190, 112, 11, 2, 'url(#gold)')}
    <path fill="url(#gold)" d="M160 182C142 154 116 158 122 172 126 182 146 184 160 182ZM160 182C178 154 204 158 198 172 194 182 174 184 160 182Z"/>`, line('M130 150V186M190 150V186', '#28407f', 6)),
  print('printer-noel', 'Máy in cây thông', 'noel', `<path fill="url(#green)" d="M120 140L142 164H132L150 182H136L152 197H88L104 182H90L108 164H98Z"/>
    ${dot(120, 143, 6, '#ffd54a')}${dot(112, 166, 3.6, '#ff5b61')}${dot(128, 176, 3.6, '#ffd54a')}${dot(108, 188, 3.6, '#ffd54a')}${dot(130, 190, 3.6, '#ff5b61')}`),
  dress('mbot', 'mbot-noel', 'mBot tuần lộc', 'noel', 280, 270, [0, 40], `
    ${mirror(270, line('M108 92C100 66 84 50 58 40M88 60C90 42 84 26 74 14M72 47C58 52 42 50 28 40', '#9a6238', 13))}${dot(135, 191, 13, 'url(#red)')}${dot(131, 187, 4, '#fff', 'opacity=".7"')}`),
  S('santa-hat', 'Mũ Noel', 'noel', 250, 190, `
    <path fill="#f04f5c" d="M38 142C44 70 92 16 146 18 194 20 222 56 224 100 206 86 190 84 176 92 190 106 198 124 200 142Z"/><path stroke-width="4" d="M176 92C166 84 156 80 146 80"/>${shine('M66 100q10-36 38-52', 9)}
    <circle cx="222" cy="112" r="21" fill="#fff"/><rect x="18" y="126" width="196" height="48" rx="24" fill="#fff"/>`, { size: 250 }),
  S('antlers', 'Sừng tuần lộc', 'noel', 270, 160, `
    ${mirror(270, ['#5b3836 24', '#c08a5c 14'].map((v) => { const [color, w] = v.split(' '); return `<path stroke="${color}" stroke-width="${w}" d="M96 142C92 104 70 84 38 66M72 92C78 66 74 42 60 20M50 74C34 74 22 62 16 46"/>`; }).join(''))}
    <circle cx="96" cy="140" r="9" fill="#f04f5c" stroke-width="4"/><circle cx="174" cy="140" r="9" fill="#f04f5c" stroke-width="4"/>`, { size: 250 }),
  S('beard', 'Râu ông già Noel', 'noel', 230, 170, `
    <path fill="#fff" d="M14 18C10 70 22 104 46 112 46 134 72 146 88 140 98 162 132 162 142 140 158 146 184 134 184 112 208 104 220 70 216 18 196 48 160 56 115 56 70 56 34 48 14 18Z"/><path fill="#ff8fa6" stroke-width="4" d="M100 78q15 20 30 0Z"/>
    <path fill="#fff" d="M115 54C98 30 62 34 40 62 66 86 102 82 115 66 128 82 164 86 190 62 168 34 132 30 115 54Z"/>`, { size: 230 }),
  S('tree', 'Cây thông', 'noel', 180, 220, `
    <rect x="76" y="178" width="28" height="32" rx="5" fill="#c08a5c"/>
    <path fill="#63bf7f" d="M20 178Q14 188 30 190H150Q166 188 160 178L126 130H54Z"/><path fill="#74cd8d" d="M36 132Q30 142 46 144H134Q150 142 144 132L114 84H66Z"/><path fill="#86d99b" d="M52 88Q46 98 60 98H120Q134 98 128 88L90 34Z"/>
    <path fill="#ffd45e" d="M90 8L97 24 114 26 101 37 105 54 90 45 75 54 79 37 66 26 83 24Z"/>
    <g stroke-width="4"><circle cx="38" cy="176" r="7" fill="#ff6c82"/><circle cx="142" cy="176" r="7" fill="#ffd45e"/><circle cx="116" cy="116" r="7" fill="#ff6c82"/><circle cx="66" cy="114" r="7" fill="#a9ddf3"/></g>
    ${eyes(90, 162, 18, 5.5)}${cheeks(90, 173, 32, '#ffb0c0', 7)}${smile(90, 167, 6)}`),
  S('snowman', 'Người tuyết', 'noel', 190, 220, `
    <path stroke-width="6" d="M42 142L14 116M22 124L10 128M148 142L176 116M168 124L180 128"/><circle cx="95" cy="156" r="56" fill="#fff"/><circle cx="95" cy="84" r="46" fill="#fff"/>
    <path fill="#ff6c82" d="M52 108Q95 132 138 108L142 124Q95 148 48 124ZM116 128L134 124 142 164 120 166Z"/><path fill="#4a6fa8" d="M64 44V16Q64 10 72 10H118Q126 10 126 16V44Z"/><path fill="#ff6c82" stroke="none" d="M67 32H123V42H67Z"/><rect x="48" y="42" width="94" height="12" rx="6" fill="#4a6fa8"/>
    ${eyes(95, 78, 18, 5.5)}${cheeks(95, 92, 31, '#ffb0c0', 8)}<path fill="#ff9a4d" stroke-width="4" d="M94 84L120 91 94 95Z"/><g fill="${INK}" stroke="none"><circle cx="90" cy="156" r="5"/><circle cx="90" cy="178" r="5"/></g>`),
  S('gift', 'Hộp quà', 'noel', 180, 190, `
    <path fill="#ff6c82" d="M26 90H154V168Q154 178 144 178H36Q26 178 26 168Z"/><rect x="14" y="66" width="152" height="34" rx="9" fill="#ff8fa0"/><path fill="#ffe08a" d="M76 66H104V178H76Z"/>${bow(90, 46, .85, '#ffe08a', '#f3c44e')}
    ${eyes(90, 130, 34, 6)}${cheeks(90, 146, 50, '#ffd0d8', 9)}${smile(90, 136, 7)}`),
  S('reindeer', 'Tuần lộc', 'noel', 210, 220, `
    ${mirror(210, `<path stroke-width="20" d="M78 74C72 48 56 34 34 26M58 42C62 28 58 18 52 12"/><path stroke="#c08a5c" stroke-width="11" d="M78 74C72 48 56 34 34 26M58 42C62 28 58 18 52 12"/><path fill="#d9a577" d="M44 104C20 84 8 92 8 104 10 122 30 128 46 122Z"/>`)}
    <path fill="#d9a577" d="M105 62C150 62 172 92 170 130 168 180 142 208 105 208 68 208 42 180 40 130 38 92 60 62 105 62Z"/><path fill="#fbe5d3" stroke="none" d="M105 142C138 142 154 158 150 174 144 196 126 205 105 205 84 205 66 196 60 174 56 158 72 142 105 142Z"/>
    ${eyes(105, 122, 34, 7)}${cheeks(105, 140, 50, '#ff9f9f', 11)}<ellipse cx="105" cy="154" rx="17" ry="14" fill="#f04f5c"/><path stroke="#fff" stroke-width="4" d="M97 150q3-5 8-5"/>${mouth(105, 176, 7)}`),
  S('candy-cane', 'Kẹo gậy', 'noel', 150, 210, `
    <path stroke-width="38" d="M46 184V70C46 24 112 24 112 70V84"/><path stroke="#fff" stroke-width="28" d="M46 184V70C46 24 112 24 112 70V84"/><path stroke="#f04f5c" stroke-width="28" stroke-linecap="butt" stroke-dasharray="17 19" d="M46 192V70C46 24 112 24 112 70V94"/>${bow(46, 126, .5, '#8fd9a0', '#63bf7f')}`),
  S('gingerbread', 'Bánh gừng', 'noel', 190, 220, `
    <path fill="#d99a5e" d="M95 12C130 12 148 38 144 64 142 78 136 86 130 92 146 92 158 88 168 90 186 94 186 122 168 126 156 128 144 128 136 128 138 146 148 164 156 180 162 204 132 216 118 200 110 190 104 174 95 174 86 174 80 190 72 200 58 216 28 204 34 180 42 164 52 146 54 128 46 128 34 128 22 126 4 122 4 94 22 90 32 88 44 92 60 92 54 86 48 78 46 64 42 38 60 12 95 12Z"/>
    <g stroke="#fff" stroke-width="5"><path d="M20 102q6 6 0 14M170 102q-6 6 0 14M42 186q10-2 14 10M148 186q-10-2-14 10"/></g><g stroke-width="4"><circle cx="95" cy="116" r="7" fill="#ff6c82"/><circle cx="95" cy="142" r="7" fill="#8fd9a0"/></g>
    ${eyes(95, 52, 22, 6)}${cheeks(95, 66, 36, '#f58f7a', 9)}${smile(95, 60, 8)}`),
  S('bell', 'Chuông vàng', 'noel', 190, 200, `
    <circle cx="95" cy="172" r="16" fill="#f0a93a"/><path fill="#ffd45e" d="M95 38C136 38 148 72 150 104 152 128 160 140 170 150 178 160 172 168 160 168H30C18 168 12 160 20 150 30 140 38 128 40 104 42 72 54 38 95 38Z"/><path stroke-width="4" d="M36 144H154"/>${shine('M60 100q2-28 16-38', 9)}
    <path fill="#74cd8d" d="M92 46C70 56 44 50 32 32 54 18 80 24 92 46ZM98 46C120 56 146 50 158 32 136 18 110 24 98 46Z"/><g fill="#f04f5c" stroke-width="4"><circle cx="84" cy="42" r="10"/><circle cx="106" cy="42" r="10"/><circle cx="95" cy="26" r="10"/></g>
    ${eyes(95, 104, 24, 6)}${cheeks(95, 118, 40, '#ffab87', 9)}${smile(95, 110, 7)}`),
  S('wreath', 'Vòng nguyệt quế', 'noel', 200, 210, `
    ${Array.from({ length: 14 }, (_, i) => { const a = i / 14 * Math.PI * 2; return `<circle cx="${(100 + Math.cos(a) * 66).toFixed(1)}" cy="${(100 + Math.sin(a) * 66).toFixed(1)}" r="23" fill="${i % 2 ? '#63bf7f' : '#86d99b'}"/>`; }).join('')}
    <g fill="#f04f5c" stroke-width="4">${Array.from({ length: 7 }, (_, i) => { const a = i / 7 * Math.PI * 2 - Math.PI / 2; return `<circle cx="${(100 + Math.cos(a) * 66).toFixed(1)}" cy="${(100 + Math.sin(a) * 66).toFixed(1)}" r="8"/>`; }).join('')}</g>${bow(100, 154, .8, '#ff6c82', '#e5485f')}`),
  S('snowflake', 'Bông tuyết', 'noel', 180, 180, `<g stroke="#4aa3dc" stroke-width="11">${Array.from({ length: 6 }, (_, i) => `<path transform="rotate(${i * 60} 90 90)" d="M90 90V16M68 28L90 48 112 28"/>`).join('')}</g><circle cx="90" cy="90" r="13" fill="#fff" stroke="#4aa3dc" stroke-width="8"/>`),

  // Tết
  dress('robot', 'robot-tet', 'Robot chúc Tết', 'tet', 290, 316, [0, 16], `
    <path fill="url(#red)" d="M36 92C34 42 70 22 120 22 170 22 206 42 204 92 186 74 156 66 120 66 84 66 54 74 36 92Z"/>${line('M44 72Q76 46 120 46T196 72M58 50Q86 34 120 34T182 50', '#8f1219', 4, 'opacity=".6"')}${dot(120, 48, 13, 'url(#gold)')}
    <g transform="rotate(10 246 134)">${box(218, 92, 56, 80, 8, 'url(#red)')}<path fill="url(#gold)" d="M218 100Q218 92 226 92H266Q274 92 274 100L246 122Z"/>${bloom(246, 146, 14, '#ffd54a', '#ee6c1f')}</g>`),
  dress('drone', 'drone-tet', 'Drone chở đèn lồng', 'tet', 320, 310, [0, 0], `
    ${oval(160, 226, 62, 46, 'url(#red)')}${line('M160 180V272M132 185Q106 226 132 267M188 185Q214 226 188 267', '#ffd54a', 4, 'opacity=".8"')}${box(130, 172, 60, 16, 7, 'url(#gold)')}${box(130, 264, 60, 16, 7, 'url(#gold)')}${line('M148 282V302M160 282V306M172 282V302', '#eda821', 6)}${gloss('M116 214q4-14 14-20')}`, line('M160 150V176', '#28407f', 7)),
  print('printer-tet', 'Máy in bánh chưng', 'tet', `${box(93, 147, 54, 50, 9, 'url(#green)')}${line('M111 148V196M129 148V196M94 163H146M94 181H146', '#ffe9a8', 4)}${dot(113, 172, 2.8, '#0a2744')}${dot(127, 172, 2.8, '#0a2744')}${line('M117 176q3 3 6 0', '#0a2744', 2.6)}`),
  dress('mbot', 'mbot-tet', 'mBot chở hoa mai', 'tet', 280, 290, [0, 60], '', `
    ${line('M126 130C116 88 92 62 54 40M106 84C120 58 124 40 118 20M82 58C80 40 76 28 66 16', '#8a5a3c', 10)}${[[52, 40, 24], [118, 24, 24], [66, 14, 16], [96, 70, 22], [134, 66, 19], [40, 72, 16], [90, 34, 16]].map(([x, y, r], i) => bloom(x + 4, y + 8, r, i % 2 ? '#ffe27a' : '#ffc21f', '#e8672a')).join('')}`),
  S('khan-dong', 'Khăn đóng', 'tet', 260, 130, `
    <path fill="#e8434f" d="M16 112C10 44 62 14 130 14 198 14 250 44 244 112 222 84 180 72 130 72 80 72 38 84 16 112Z"/><path stroke-width="4" d="M22 82Q60 48 130 48T238 82M40 50Q76 28 130 28T220 50"/><circle cx="130" cy="50" r="18" fill="#ffd45e"/><circle cx="130" cy="50" r="7" fill="#74cd8d" stroke-width="4"/>`, { size: 250 }),
  S('non-la', 'Nón lá', 'tet', 280, 170, `
    <path stroke="#ff8fa6" stroke-width="9" d="M66 116Q74 160 104 160M214 116Q206 160 176 160"/><path fill="#fbe3ae" d="M140 12Q148 12 156 22L266 108Q272 118 258 122 200 138 140 138 80 138 22 122 8 118 14 108L124 22Q132 12 140 12Z"/>
    <path stroke="#c99a55" stroke-width="4" d="M108 38Q140 48 172 38M80 60Q140 76 200 60M50 84Q140 108 230 84M140 16V134M132 20L84 130M148 20L196 130"/>`, { size: 260 }),
  S('hoa-dao', 'Cành đào', 'tet', 230, 190, branch('#ff9db8', '#ffc9d8', '#ffd45e')),
  S('hoa-mai', 'Cành mai', 'tet', 230, 190, branch('#ffd23f', '#ffe682', '#f0803a')),
  S('li-xi', 'Bao lì xì', 'tet', 150, 200, `
    <rect x="14" y="12" width="122" height="176" rx="14" fill="#f04f5c"/><path fill="#ffd45e" d="M14 40V26Q14 12 28 12H122Q136 12 136 26V40Q104 72 75 72T14 40Z"/>${flower(75, 66, 24, '#fff4c4', '#f0803a')}
    ${eyes(75, 122, 24, 6)}${cheeks(75, 138, 40, '#ffb7bd', 9)}${smile(75, 128, 7)}<path stroke="#ffd45e" stroke-width="4" d="M30 170H120"/>`),
  S('banh-chung', 'Bánh chưng', 'tet', 180, 180, `
    <rect x="16" y="16" width="148" height="148" rx="20" fill="#6fbf73"/><path stroke="#4c9a58" stroke-width="4" d="M28 50L50 28M130 152L152 130M28 130L50 152M130 28L152 50"/>
    <g stroke="#fff1c2" stroke-width="8"><path d="M64 20V160M116 20V160M20 58H160M20 128H160"/></g>${eyes(90, 86, 26, 6.5)}${cheeks(90, 104, 44, '#ffb0a8', 10)}${smile(90, 94, 8)}`),
  S('den-long', 'Đèn lồng', 'tet', 180, 220, `
    <path stroke-width="6" d="M90 26V8"/><path stroke="#f0a93a" stroke-width="7" d="M76 164V200M90 164V210M104 164V200"/><ellipse cx="90" cy="96" rx="76" ry="60" fill="#f04f5c"/><path stroke="#ffb35c" stroke-width="4" d="M56 44Q26 96 56 148M124 44Q154 96 124 148"/>
    <rect x="52" y="26" width="76" height="18" rx="8" fill="#ffd45e"/><rect x="52" y="148" width="76" height="18" rx="8" fill="#ffd45e"/>${eyes(90, 92, 26, 6.5)}${cheeks(90, 108, 42, '#ffb0a8', 10)}${smile(90, 100, 8)}`),
  S('phao', 'Tràng pháo', 'tet', 160, 230, `
    <path stroke-width="6" d="M80 10V196"/>${[0, 1, 2, 3].map((i) => mirror(160, `<rect x="16" y="${34 + i * 40}" width="58" height="26" rx="8" transform="rotate(20 45 ${47 + i * 40})" fill="${i % 2 ? '#ff7a70' : '#f04f5c'}"/><path stroke="#ffd45e" stroke-width="5" d="M27 ${32 + i * 40}l-8 21"/>`)).join('')}
    <path fill="#ffd45e" d="M80 188L87 200 101 196 97 209 109 216 95 219 80 225 65 219 51 216 63 209 59 196 73 200Z"/>${flower(80, 22, 18, '#ffd45e', '#f04f5c')}`),
  S('dua-hau', 'Dưa hấu', 'tet', 220, 150, `
    <path fill="#63bf7f" d="M10 30Q6 20 18 20H202Q214 20 210 30C200 96 162 138 110 138 58 138 20 96 10 30Z"/><path fill="#eaf7d2" stroke="none" d="M25 24H195C186 82 154 120 110 120 66 120 34 82 25 24Z"/><path fill="#ff6c82" stroke="none" d="M35 23H185C176 74 148 107 110 107 72 107 44 74 35 23Z"/>
    <g fill="${INK}" stroke="none"><ellipse cx="60" cy="38" rx="4" ry="6"/><ellipse cx="160" cy="38" rx="4" ry="6"/><ellipse cx="110" cy="34" rx="4" ry="6"/><ellipse cx="110" cy="94" rx="4" ry="6"/></g>${eyes(110, 60, 26, 6.5)}${cheeks(110, 74, 42, '#ffb0b8', 9)}${smile(110, 68, 8)}`),
  S('thoi-vang', 'Thỏi vàng', 'tet', 230, 150, `
    <ellipse cx="115" cy="58" rx="52" ry="42" fill="#ffe59a"/><path fill="#ffd045" d="M10 40C4 28 14 20 28 26 56 44 80 64 115 64 150 64 174 44 202 26 216 20 226 28 220 40 208 72 200 104 182 126 176 134 166 136 156 136H74C64 136 54 134 48 126 30 104 22 72 10 40Z"/>${shine('M86 34q8-8 18-10', 8)}
    ${eyes(115, 94, 28, 6.5)}${cheeks(115, 110, 46, '#ffab6b', 10)}${smile(115, 102, 8)}`),
  S('quat', 'Chậu quất', 'tet', 190, 220, `
    <path fill="#63bf7f" d="M95 12C122 8 136 24 138 36 166 38 180 62 172 84 186 106 172 138 146 138 130 154 60 154 44 138 18 138 4 106 18 84 10 62 24 38 52 36 54 24 68 8 95 12Z"/>
    <g fill="#ffa53d" stroke-width="4">${[[62, 58], [104, 38], [138, 68], [44, 104], [84, 88], [122, 104], [150, 114], [82, 128]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12"/>`).join('')}</g>
    <path fill="#f04f5c" d="M42 160H148L138 202Q136 212 126 212H64Q54 212 52 202Z"/><rect x="34" y="146" width="122" height="22" rx="9" fill="#ff7a70"/>${eyes(95, 184, 18, 5)}${cheeks(95, 194, 31, '#ffb7bd', 7)}${smile(95, 188, 5)}`),
  S('de-con', 'Dê con', 'tet', 210, 210, `
    ${mirror(210, `<path fill="#e6bd84" d="M82 62C60 56 46 38 50 14 68 18 92 34 98 58Z"/><path stroke-width="4" d="M58 32l12-6M68 46l12-8"/><path fill="#fff" d="M46 92C24 76 6 84 4 98 10 116 32 122 48 114Z"/><path fill="#ffc2cf" stroke="none" d="M40 98C28 90 18 92 14 98 20 108 32 110 42 108Z"/>`)}
    <path fill="#fff6e9" d="M88 184Q92 206 105 206T122 184Z"/><path fill="#fff" d="M105 50C150 50 170 82 168 118 166 162 140 188 105 188 70 188 44 162 42 118 40 82 60 50 105 50Z"/>
    <path fill="#fff6e9" d="M72 66C62 50 80 38 90 46 94 32 116 32 120 46 130 38 148 50 138 66 136 78 120 80 114 72 108 82 100 82 96 72 90 80 74 78 72 66Z"/>
    ${happy(105, 112, 34, 11)}${cheeks(105, 134, 48, '#ffb0c0', 12)}<path fill="#ff8fa6" stroke-width="4" d="M97 140h16l-8 9Z"/>${mouth(105, 152, 7)}`),
];
