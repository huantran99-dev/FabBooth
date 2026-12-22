// Gom các tệp trang web cần vào thư mục dist/ để Netlify phục vụ thẳng, không qua máy chủ.
import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CSP } from '../lib/photo.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(root, 'dist');
const copy = async (from, to) => {
  await mkdir(path.dirname(path.join(dist, to)), { recursive: true });
  await cp(path.join(root, from), path.join(dist, to), { recursive: true });
};

await rm(dist, { recursive: true, force: true });
await copy('public', '.');

for (const name of ['vision_bundle.mjs', 'wasm/vision_wasm_internal.js', 'wasm/vision_wasm_internal.wasm', 'wasm/vision_wasm_internal.wasm.gz']) {
  await copy(`node_modules/@mediapipe/tasks-vision/${name}`, `vendor/mediapipe/${name}`);
}
for (const css of ['dongle/700.css', 'gowun-dodum/400.css']) {
  const from = `node_modules/@fontsource/${css}`;
  await copy(from, `vendor/${css}`);
  for (const [, file] of (await readFile(path.join(root, from), 'utf8')).matchAll(/url\(\.\/([^)]+)\)/g)) {
    await copy(path.join(path.dirname(from), file), path.join('vendor', path.dirname(css), file));
  }
}

await writeFile(path.join(dist, '_headers'), `/*
  Content-Security-Policy: ${CSP}
  Permissions-Policy: camera=(self), microphone=()
  Referrer-Policy: no-referrer
  X-Content-Type-Options: nosniff
/vendor/*
  Cache-Control: public, max-age=604800
`);
console.log('Đã gom trang web vào dist/');
