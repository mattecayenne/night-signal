import { cp, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { renderBody, renderHead } from '../src/render.ts';
import { routes, studioMode } from '../src/site.ts';

const root = new URL('../', import.meta.url);
const preview = new URL('preview/', root);
const at = (relativePath) => new URL(relativePath, preview);
const context = {
  preview: true, forms: false, filePreview: true,
  merchTestCheckout: studioMode(process.env.PUBLIC_STUDIO_MODE) === 'staging',
};

await mkdir(preview, { recursive: true });
for (const asset of ['favicon.svg', 'studio.css', 'fonts', 'icons', 'media', 'scripts']) {
  await cp(new URL(`public/${asset}`, root), at(asset), { recursive: true });
}
await cp(new URL('assets/merch/', root), at('media/merch/'), { recursive: true });
await mkdir(at('demo/'), { recursive: true });
for (const file of ['before.opus', 'after.opus']) {
  await cp(new URL(`assets/${file}`, root), at(`demo/${file}`));
}
for (const route of routes()) {
  const folder = route ? at(`${route}/`) : preview;
  await mkdir(folder, { recursive: true });
  const html = `<!doctype html><html lang="en"><head>${renderHead(route, context)}</head><body>${renderBody(route, context)}</body></html>`;
  await writeFile(new URL('index.html', folder), html);
}
console.log(fileURLToPath(at('index.html')));
