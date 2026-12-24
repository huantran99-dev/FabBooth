// Nhận diện ngón cái. Chạy trong luồng riêng, máy không hỗ trợ thì chạy thưa hơn ngay trên trang.
const SIDE = 640; // mô hình chỉ cần ảnh nhỏ, gửi nguyên khung camera chỉ thêm chậm

const smallSize = ({ videoWidth: w, videoHeight: h }) => { const k = Math.min(1, SIDE / Math.max(w, h)); return [Math.round(w * k), Math.round(h * k)]; };

async function inWorker() {
  if (!window.Worker || !window.OffscreenCanvas || !window.createImageBitmap) throw new Error('Trình duyệt chưa hỗ trợ luồng riêng');
  const worker = new Worker('/js/hand-worker.js');
  let waiting;
  const ask = (message, transfer) => new Promise((resolve, reject) => { waiting = { resolve, reject }; worker.postMessage(message, transfer); });
  worker.onmessage = ({ data }) => (data.type === 'error' ? waiting?.reject(new Error(data.message)) : waiting?.resolve(data.hand ?? null));
  worker.onerror = (e) => { e.preventDefault(); waiting?.reject(new Error(e.message || 'Luồng nhận diện tay bị lỗi')); };
  try { await ask({ type: 'load' }); } catch (err) { worker.terminate(); throw err; }
  return {
    rest: 80,
    async detect(video, now) {
      const [resizeWidth, resizeHeight] = smallSize(video);
      const image = await createImageBitmap(video, { resizeWidth, resizeHeight });
      return ask({ type: 'frame', image, now }, [image]);
    },
  };
}

async function onPage() {
  const { createRecognizer } = await import('./hand-core.js');
  const recognize = await createRecognizer(['GPU', 'CPU']);
  const canvas = document.createElement('canvas');
  return {
    rest: 240,
    async detect(video, now) {
      const [w, h] = smallSize(video);
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      canvas.getContext('2d').drawImage(video, 0, 0, w, h);
      return recognize(canvas, now);
    },
  };
}

/** detect() trả về {x, y, size} theo tỉ lệ khung hình hoặc null. rest: số ms nên nghỉ giữa hai lần. */
export const createThumbDetector = () => inWorker().catch((err) => { console.info('Nhận diện tay chạy trên trang:', err.message); return onPage(); });
