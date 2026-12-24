// Phần lõi nhận diện ngón cái bằng MediaPipe. Chạy được cả trong luồng riêng lẫn trên trang.
const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';
const WASM_URL = '/vendor/mediapipe/wasm/vision_wasm_internal.wasm';
const MIN_SCORE = .5;

/** Lấy mô hình từ bộ nhớ trình duyệt, lần đầu mới tải qua mạng. */
async function loadModel() {
  const cache = await caches.open('fabbooth-models-v1').catch(() => null);
  let res = await cache?.match(MODEL_URL);
  if (!res) {
    res = await fetch(MODEL_URL);
    if (!res.ok) throw new Error(`Không tải được mô hình (${res.status})`);
    await cache?.put(MODEL_URL, res.clone()).catch(() => {});
  }
  return new Uint8Array(await res.arrayBuffer());
}

/** Tải bản nén (4 MB thay vì 14 MB) rồi giải nén ngay trong trình duyệt. Không được thì dùng bản gốc. */
async function loadWasm() {
  try {
    const res = await fetch(`${WASM_URL}.gz`);
    if (!res.ok) return WASM_URL;
    const plain = new Response(res.body.pipeThrough(new DecompressionStream('gzip')), { headers: { 'Content-Type': 'application/wasm' } });
    return URL.createObjectURL(await plain.blob());
  } catch { return WASM_URL; }
}

/** image là khung hình đã thu nhỏ. Trả về {x, y, size} tính theo tỉ lệ khung hình (size theo chiều cao), hoặc null. */
export async function createRecognizer(delegates) {
  const [{ GestureRecognizer }, model, wasm] = await Promise.all([
    import('/vendor/mediapipe/vision_bundle.mjs'),
    loadModel(),
    loadWasm(),
  ]);
  const files = {
    wasmLoaderPath: '/vendor/mediapipe/wasm/vision_wasm_internal.js',
    wasmBinaryPath: wasm,
  };
  const make = (delegate) => GestureRecognizer.createFromOptions(files, {
    baseOptions: { modelAssetBuffer: model.slice(), delegate },
    runningMode: 'VIDEO',
    numHands: 2,
  });
  const [first, second] = delegates;
  const recognizer = await make(first).catch(() => make(second));
  if (wasm !== WASM_URL) URL.revokeObjectURL(wasm);

  let last = 0;
  return (image, now) => {
    last = Math.max(now, last + 1);
    const { gestures, landmarks } = recognizer.recognizeForVideo(image, last);
    const i = gestures.findIndex(([g]) => g?.categoryName === 'Thumb_Up' && g.score >= MIN_SCORE);
    if (i < 0) return null;
    const xs = landmarks[i].map((p) => p.x), ys = landmarks[i].map((p) => p.y);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, size: Math.max((x1 - x0) * image.width / image.height, y1 - y0) };
  };
}
