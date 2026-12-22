// Nén sẵn thư viện nhận diện tay để điện thoại dùng 4G tải nhanh hơn (khoảng 14 MB còn 4 MB).
import { readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

const dir = new URL('../node_modules/@mediapipe/tasks-vision/', import.meta.url);
for (const name of ['vision_bundle.mjs', 'wasm/vision_wasm_internal.js', 'wasm/vision_wasm_internal.wasm']) {
  const data = await readFile(new URL(name, dir));
  const packed = gzipSync(data, { level: 9 });
  await writeFile(new URL(`${name}.gz`, dir), packed);
  console.log(`${name}: ${(data.length / 1e6).toFixed(1)} MB còn ${(packed.length / 1e6).toFixed(1)} MB`);
}
