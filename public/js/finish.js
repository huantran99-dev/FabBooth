// Nhận ảnh: tải về, in, mã QR.
import { toBlob } from './compose.js';
import { renderFinal } from './decorate.js';
import { $, el, state, toast } from './state.js';

// Trên điện thoại, bảng chia sẻ của máy cho lưu thẳng vào thư viện ảnh hoặc gửi Zalo, Instagram.
const phone = matchMedia('(pointer: coarse)').matches;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
// Trình duyệt nằm trong Zalo, Facebook, Instagram… thường chặn việc tải tệp mà không báo gì.
const inApp = /Zalo|FBAN|FBAV|FB_IAB|Instagram|Line\/|TikTok|musical_ly|BytedanceWebview|; wv\)/i.test(navigator.userAgent);
let file, canvas, urls = [], shared = null;

export function initFinish({ onBack, onAgain }) {
  $('#back-decorate').onclick = onBack;
  $('#again').onclick = onAgain;
  $('#save-png').onclick = () => save('image/png', 'png');
  $('#save-jpg').onclick = () => save('image/jpeg', 'jpg', .93);
  $('#share').onclick = share;
  $('#native-share').onclick = nativeShare;
  $('#print').onclick = print;
  $('.paper').addEventListener('animationend', () => $('.paper').classList.replace('out', 'ready'));
  $('#qr-close').onclick = () => $('#qr-dialog').close();
  $('#qr-copy').onclick = copyLink;
  $('#save-close').onclick = () => $('#save-dialog').close();
  $('#save-link').onclick = () => { $('#save-dialog').close(); share(); };
}

const track = (blob) => { const u = URL.createObjectURL(blob); urls.push(u); return u; };

export async function openFinish() {
  urls.forEach(URL.revokeObjectURL);
  urls = []; shared = null;
  $('#result').removeAttribute('src');
  $('#print-note').textContent = state.layoutId === 'grid4'
    ? 'Mỗi tờ in được một tấm.' : 'Mỗi tờ in hai dải giống nhau, cắt đôi để chia cho bạn mình.';
  canvas = await renderFinal();
  const img = $('#result');
  const blob = await toBlob(canvas, 'image/jpeg', .93);
  file = new File([blob], 'fabbooth.jpg', { type: 'image/jpeg' });
  const canShare = phone && Boolean(navigator.canShare?.({ files: [file] }));
  $('#native-share').hidden = !canShare;
  $('#native-share').textContent = ios ? 'Lưu vào Ảnh hoặc gửi' : 'Gửi ảnh cho bạn bè';
  $('#share').className = canShare ? 'btn soft' : 'btn big';
  img.src = track(blob);
  await img.decode();
  const paper = $('.paper');
  paper.classList.remove('out', 'ready'); void paper.offsetWidth; paper.classList.add('out');
}

async function save(type, ext, quality) {
  const d = new Date(), two = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${two(d.getMonth() + 1)}${two(d.getDate())}-${two(d.getHours())}${two(d.getMinutes())}${two(d.getSeconds())}`;
  const name = `fabbooth-${stamp}.${ext}`;
  const image = new File([await toBlob(canvas, type, quality)], name, { type });
  const href = track(image);
  // iPhone cất tệp tải về ở ứng dụng Tệp, muốn vào thư viện Ảnh phải qua bảng chia sẻ hoặc nhấn giữ ảnh.
  if (!phone || !(ios || inApp)) {
    const a = el('a', { href, download: name });
    document.body.append(a); a.click(); a.remove();
  }
  if (!phone) return toast(`Đang tải ${name}. Ảnh nằm trong thư mục Tải xuống.`);

  const canShare = ios && Boolean(navigator.canShare?.({ files: [image] }));
  $('#save-img').src = href;
  $('#save-share').hidden = !canShare;
  $('#save-share').onclick = () => sendFile(image);
  $('#save-link').hidden = !inApp || canShare;
  Object.assign($('#save-file'), { href, download: name, hidden: inApp, textContent: ios ? 'Tải vào mục Tệp' : 'Tải lại' });
  $('#save-note').textContent = canShare
    ? 'Bấm Lưu vào Ảnh rồi chọn “Lưu hình ảnh”. Hoặc nhấn giữ vào ảnh ở trên và chọn Lưu vào Ảnh.'
    : inApp
    ? 'Bạn đang mở trang trong một ứng dụng khác nên máy có thể chặn lưu ảnh. Bấm Lấy link ảnh, chép link rồi dán vào Chrome hoặc Safari để tải.'
    : ios
    ? 'Nhấn giữ vào ảnh ở trên rồi chọn Lưu vào Ảnh.'
    : 'Ảnh nằm trong thư mục Tải xuống (Download). Mở ứng dụng Tệp, hoặc album Download trong thư viện ảnh để xem.';
  $('#save-dialog').showModal();
}

async function copyLink() {
  try {
    await navigator.clipboard.writeText($('#qr-url').textContent);
    $('#qr-copy').textContent = 'Đã chép link';
  } catch { $('#qr-copy').textContent = 'Nhấn giữ vào link để chép'; }
}

const nativeShare = () => sendFile(file);
async function sendFile(image) {
  try { await navigator.share({ files: [image] }); } catch (err) {
    if (err.name === 'AbortError') return;
    console.error(err);
    // Thông báo nổi bị hộp thoại che, nên khi hộp thoại đang mở thì báo ngay trong đó.
    if ($('#save-dialog').open) $('#save-note').textContent = 'Chưa mở được bảng chia sẻ. Bạn nhấn giữ vào ảnh ở trên rồi chọn Lưu vào Ảnh.';
    else toast('Chưa mở được bảng chia sẻ. Bạn dùng nút Tải JPG nhé.');
  }
}

async function share() {
  const button = $('#share');
  button.disabled = true;
  button.textContent = 'Đang tạo mã…';
  try {
    if (!shared) {
      const res = await fetch('/api/share', { method: 'POST', headers: { 'Content-Type': 'image/jpeg' }, body: file });
      const data = await res.json().catch(() => ({}));
      if (res.status === 429) return toast(data.error || 'Có quá nhiều ảnh gửi từ mạng này. Bạn chờ một phút rồi thử lại nhé.');
      if (!res.ok) throw new Error(data.error);
      shared = data;
    }
    const qr = new DOMParser().parseFromString(shared.qr, 'image/svg+xml').documentElement;
    qr.setAttribute('role', 'img');
    qr.setAttribute('aria-label', 'Mã QR để tải ảnh');
    $('#qr').replaceChildren(qr);
    $('#qr-note').textContent = shared.temporary
      ? 'Mở camera điện thoại để quét. Ảnh chỉ được giữ tạm, bạn tải về ngay nhé.'
      : shared.public
      ? `Mở camera điện thoại để quét. Ảnh được giữ trong ${shared.hours} giờ.`
      : shared.reachable
      ? `Điện thoại cần dùng chung Wi-Fi với máy này. Ảnh được giữ trong ${shared.hours} giờ.`
      : 'Máy này chưa vào mạng nào nên điện thoại chưa mở được. Hãy kết nối Wi-Fi rồi tạo lại mã.';
    $('#qr-url').textContent = shared.url;
    if (!shared.reachable) shared = null;
    $('#qr-copy').textContent = 'Chép link';
    $('#qr-dialog').showModal();
  } catch (err) {
    console.error(err);
    toast('Chưa tạo được mã QR. Kiểm tra kết nối rồi thử lại, hoặc bấm Tải JPG để lấy ảnh ngay.');
  } finally {
    button.disabled = false;
    button.textContent = 'Nhận qua mã QR';
  }
}

async function print() {
  const a4 = $('[name=paper]:checked').value === 'a4';
  const copies = state.layoutId === 'grid4' ? 1 : 2;
  const area = $('#print-area');
  const src = track(await toBlob(canvas, 'image/jpeg', .97));
  const images = Array.from({ length: copies }, () => el('img', { src, alt: '' }));
  area.className = `${copies === 2 ? 'two' : 'one'}${a4 ? ' a4' : ''}`;
  area.replaceChildren(el('style', { textContent: `@page { size: ${a4 ? 'A4 portrait' : '4in 6in'}; margin: ${a4 ? '12mm' : '0'}; }` }), el('div', {}, ...images));
  await Promise.all(images.map((i) => i.decode()));
  window.print();
}
