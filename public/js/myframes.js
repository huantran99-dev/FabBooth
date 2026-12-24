// Khung tự tạo: bắt đầu từ khung trắng trơn, người dùng chọn màu, hoạ tiết, viền, tiêu đề. Lưu trên máy của họ.
// Thẻ logo EIU | EIU FabLab và hình FabLab ở góc ảnh luôn có, giống mọi khung khác.
import { FRAMES, PATTERNS } from './compose.js';

const KEY = 'fabbooth-khung-cua-toi';
export const MAX_FRAMES = 12;

export const COLORS = [
  ['#ffffff', 'Trắng'], ['#ffc9d9', 'Hồng phấn'], ['#ff8fae', 'Hồng'], ['#cd2027', 'Đỏ FabLab'], ['#ffd56b', 'Vàng'], ['#f08a24', 'Cam'],
  ['#bfe8c8', 'Bạc hà'], ['#139b49', 'Xanh lá FabLab'], ['#bfe0f8', 'Xanh trời'], ['#33459d', 'Xanh FabLab'], ['#134169', 'Xanh EIU'], ['#d9c8f5', 'Tím nhạt'], ['#a68556', 'Vàng đồng EIU'], ['#1d191b', 'Đen'],
];
export const PATTERN_NAMES = { none: 'Trơn', dots: 'Chấm bi', checks: 'Ca rô', stripes: 'Sọc chéo', squares: 'Kẻ ô', hearts: 'Trái tim', stars: 'Ngôi sao', flowers: 'Hoa', snow: 'Tuyết', layers: 'In 3D', circuit: 'Mạch điện' };
export const BORDERS = { none: 'Không viền', solid: 'Viền trơn', gloss: 'Viền bóng', dashed: 'Nét đứt' };
export const CORNERS = { square: ['Vuông', 0], soft: ['Bo nhẹ', 18], round: ['Bo tròn', 64] };
export const FIGURES = {
  logo: ['Logo', ['logo', 'logo-eiu', 'logo']],
  maker: ['Drone, máy in, mBot', ['drone', 'printer', 'mbot']],
  robot: ['Robot, tay cầm', ['controller', 'spool', 'robot']],
  noel: ['Giáng sinh', ['drone-noel', 'tree', 'robot-noel']],
  tet: ['Tết', ['drone-tet', 'banh-chung', 'robot-tet']],
};

const BLANK = { name: '', bg: '#ffffff', pattern: 'none', patternColor: '#ffc9d9', border: 'none', borderColor: '#33459d', corner: 'soft', title: 'FABLAB', titleColor: 'rgb', figures: 'logo' };
/** Các khung trắng để bắt đầu. */
export const STARTERS = [
  { ...BLANK, name: 'Trắng trơn' },
  { ...BLANK, name: 'Trắng có viền', border: 'solid', borderColor: '#134169' },
  { ...BLANK, name: 'Trắng nét đứt', border: 'dashed', borderColor: '#ff8fae', corner: 'round' },
];

const isColor = (v) => /^#[0-9a-f]{6}$/i.test(v);
const text = (v, max) => String(v ?? '').normalize('NFC').slice(0, max);
/** Dữ liệu lưu trên máy có thể cũ hoặc hỏng, nên mục nào lạ thì trả về mặc định. */
export function clean(s = {}) {
  const pick = (key, options) => (Object.hasOwn(options, s[key]) ? s[key] : BLANK[key]), color = (key) => (isColor(s[key]) ? s[key] : BLANK[key]);
  return {
    id: /^mine-[\w-]+$/.test(s.id) ? s.id : newId(), name: text(s.name, 20) || 'Khung của tôi', title: text(s.title, 12),
    bg: color('bg'), patternColor: color('patternColor'), borderColor: color('borderColor'), titleColor: s.titleColor === 'rgb' ? 'rgb' : isColor(s.titleColor) ? s.titleColor : 'rgb',
    pattern: pick('pattern', PATTERN_NAMES), border: pick('border', BORDERS), corner: pick('corner', CORNERS), figures: pick('figures', FIGURES),
  };
}
let count = 0;
const newId = () => `mine-${Date.now().toString(36)}-${count++}`;

/** Độ sáng của màu theo mắt người, từ 0 đến 1. */
export function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  return .2126 * r + .7152 * g + .0722 * b;
}

/** Đổi lựa chọn của người dùng thành khung mà bộ ghép ảnh hiểu được. */
export function toFrame(s) {
  const ink = luminance(s.bg) > .27 ? '#134169' : '#ffffff', logo = s.figures === 'logo';
  return {
    id: s.id, name: s.name, plain: true, bg: [s.bg, s.bg], ink,
    pattern: PATTERNS[s.pattern], patternColor: s.patternColor,
    border: s.border === 'none' ? undefined : s.borderColor, borderStyle: s.border, radius: CORNERS[s.corner][1], ring: s.border === 'none' ? '#134169' : s.borderColor,
    title: s.title.trim().toLocaleUpperCase('vi'), letters: s.titleColor === 'rgb' ? FRAMES[0].letters : [[s.titleColor, s.titleColor]],
    items: FIGURES[s.figures][1], itemScale: logo ? .72 : 1,
  };
}

let list;
export function myFrames() {
  if (!list) {
    try { const saved = JSON.parse(localStorage.getItem(KEY)); list = Array.isArray(saved) ? saved.slice(0, MAX_FRAMES).map(clean) : []; } catch { list = []; }
  }
  return list;
}
/** Trả về false khi trình duyệt không cho lưu (chế độ riêng tư, hết chỗ). */
export function store() { try { localStorage.setItem(KEY, JSON.stringify(myFrames())); return true; } catch { return false; } }
export function create(starter) {
  const used = new Set(myFrames().map((f) => f.name));
  let n = 1; while (used.has(`Khung ${n}`)) n++;
  const spec = clean({ ...starter, id: newId(), name: `Khung ${n}` });
  myFrames().push(spec); store();
  return spec;
}
export function remove(id) { list = myFrames().filter((f) => f.id !== id); store(); }
export const findMine = (id) => myFrames().find((f) => f.id === id);
