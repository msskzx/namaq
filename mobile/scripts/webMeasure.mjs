import { createServer } from 'node:http';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');

const dist = new URL('../dist/', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.ttf': 'font/ttf', '.json': 'application/json', '.png': 'image/png', '.wasm': 'application/wasm' };

export async function measureOnWeb(route, result, { width = 400, height = 800 } = {}) {
  const server = createServer((request, response) => {
    const path = decodeURIComponent(new URL(request.url, 'http://x').pathname);
    const file = path === '/canvaskit.wasm' ? new URL('../node_modules/canvaskit-wasm/bin/full/canvaskit.wasm', import.meta.url).pathname :
      [join(dist, path), join(dist, `${path}.html`), join(dist, path, 'index.html'), join(dist, 'index.html')]
      .find(candidate => existsSync(candidate) && !candidate.endsWith('/'));
    response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    response.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
    response.setHeader('content-type', types[extname(file)] ?? 'application/octet-stream');
    response.end(readFileSync(file));
  }).listen(0);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(`http://localhost:${server.address().port}${route}`);
    await page.waitForFunction(name => globalThis[name], result, { timeout: 30 * 60 * 1000, polling: 1000 });
    return await page.evaluate(name => globalThis[name], result);
  } finally {
    await browser.close();
    server.close();
  }
}
