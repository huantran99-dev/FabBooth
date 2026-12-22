// Nhận diện cử chỉ tay bằng MediaPipe, chạy hoàn toàn trong trình duyệt.
const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';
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

export async function createThumbDetector() {
  const [{ GestureRecognizer }, model] = await Promise.all([
    import('/vendor/mediapipe/vision_bundle.mjs'),
    loadModel(),
  ]);
  const files = {
    wasmLoaderPath: '/vendor/mediapipe/wasm/vision_wasm_internal.js',
    wasmBinaryPath: '/vendor/mediapipe/wasm/vision_wasm_internal.wasm',
  };
  const make = (delegate) => GestureRecognizer.createFromOptions(files, {
    baseOptions: { modelAssetBuffer: model.slice(), delegate },
    runningMode: 'VIDEO',
    numHands: 2,
  });
  const recognizer = await make('GPU').catch(() => make('CPU'));

  let last = 0;
  return {
    /** Trả về vị trí ngón cái đang giơ {x, y, size} (0..1 theo khung video) hoặc null. */
    detect(video, now) {
      last = Math.max(now, last + 1);
      const { gestures, landmarks } = recognizer.recognizeForVideo(video, last);
      const i = gestures.findIndex(([g]) => g?.categoryName === 'Thumb_Up' && g.score >= MIN_SCORE);
      if (i < 0) return null;
      const xs = landmarks[i].map((p) => p.x), ys = landmarks[i].map((p) => p.y);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, size: Math.max((x1 - x0) * video.videoWidth, (y1 - y0) * video.videoHeight) };
    },
    close: () => recognizer.close(),
  };
}
