// Luồng riêng để nhận diện tay, nhờ vậy hình xem trước không bị khựng.
let recognize;
self.onmessage = async ({ data }) => {
  try {
    if (data.type === 'load') {
      const { createRecognizer } = await import('/js/hand-core.js');
      recognize = await createRecognizer(['CPU', 'GPU']); // chạy bằng GPU thì tranh với bộ lọc, làm hình xem trước khựng
      return postMessage({ type: 'ready' });
    }
    const hand = recognize(data.image, data.now);
    data.image.close();
    postMessage({ type: 'hand', hand });
  } catch (err) {
    postMessage({ type: 'error', message: String(err?.message ?? err) });
  }
};
