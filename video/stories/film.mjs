import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { build } from 'esbuild';

const { chromium } = createRequire(import.meta.url)('playwright');

const STYLES = {
  dimad: 'brush',
  hijr: 'clay',
  hudaybiyah: 'mosaic',
  naba: 'gouache',
  night: 'thread',
  adiyat: 'scratch',
  hashr: 'poster',
  qaf: 'felt',
  qalam: 'flat',
  rain: 'riso',
  suraqah: 'ink',
  trench: 'paper',
  waqiah: 'water',
  qamar: 'wood',
  shams: 'impress',
  abasa: 'tile',
  naziat: 'knife',
  zawra: 'marble',
  qiblah: 'gilt',
  citron: 'botanical',
  ship: 'fresco',
  ghayth: 'weave',
  river: 'pencil',
  duha: 'brass',
  inshiqaq: 'pearl',
  ibrahim: 'stipple',
  zill: 'plaster',
  sahab: 'print',
  habbah: 'straw',
  falak: 'quill',
  wadi: 'facet',
  fulk: 'folk',
  falaq: 'cyan',
  rabwah: 'shapes',
  saba: 'miniature',
  maeen: 'sand',
  mahd: 'quilt',
  farsh: 'dots',
  sabeel: 'aquatint',
};
const FPS = 30;
const here = import.meta.dirname;
const fonts = path.join(here, '../../mobile/assets/fonts');

const [story, mode, ...rest] = process.argv.slice(2);
if (!STYLES[story] || !['stills', 'frames', 'scene'].includes(mode)) {
  console.error('node film.mjs <story> stills <seconds,…> <folder> [only]\nnode film.mjs <story> frames <folder> <part> <parts>\nnode film.mjs <story> scene <folder>');
  process.exit(1);
}

async function closingFrame() {
  const { outputFiles } = await build({
    stdin: {
      contents: `import { outroDrawer } from '../../shared/video/recorder';
        import { logoUrl } from '../../mobile/src/lib/logo';
        window.closingFrame = outroDrawer();
        window.LOGO = Object.assign(new Image(), { src: logoUrl('#fcfbf8') });`,
      resolveDir: here,
      loader: 'ts',
    },
    bundle: true,
    write: false,
    tsconfigRaw: {},
    alias: { '@shared': path.join(here, '../../shared') },
  });
  return outputFiles[0].text;
}

const face = (family, file, weight = 400) => `@font-face{font-family:${family};font-weight:${weight};src:url(/fonts/${file})}`;
const scripts = ['core.js', `styles/${STYLES[story]}.js`, 'live.js', 'pen.js', 'closing.js', `${story}/text.js`]
  .concat(fs.existsSync(path.join(here, story, 'lib.js')) ? `${story}/lib.js` : [])
  .concat(`${story}/story.js`, 'film.js', 'sheets.js');
const page = `<!doctype html><meta charset="utf-8"><style>
${face('Am', 'Amiri-Regular.ttf')}${face('Am', 'Amiri-Bold.ttf', 700)}${face('Hf', 'UthmanicHafs1Ver18.ttf')}
body{margin:0}canvas{width:405px;display:block}</style><canvas id="c" width="1080" height="1920"></canvas>
${scripts.map((src) => `<script src="/${src}"></script>`).join('\n')}`;
const closing = await closingFrame();
const { outputFiles: live } = await build({
  entryPoints: [path.join(here, '../../shared/scenes/live/index.ts')],
  bundle: true,
  write: false,
  tsconfigRaw: {},
  globalName: 'LIVE',
});

const server = http
  .createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    if (pathname === '/') return response.setHeader('content-type', 'text/html').end(page);
    if (pathname === '/closing.js') return response.end(closing);
    if (pathname === '/live.js') return response.end(live[0].text);
    const file = pathname.startsWith('/fonts/') ? path.join(fonts, path.basename(pathname)) : path.join(here, pathname);
    if (!fs.existsSync(file)) return response.writeHead(404).end();
    return response.end(fs.readFileSync(file));
  })
  .listen(0, '127.0.0.1');

const browser = await chromium.launch({ args: ['--disable-gpu'], executablePath: process.env.CHROMIUM });
try {
  const tab = await browser.newPage({ viewport: { width: 405, height: 720 } });
  tab.on('pageerror', (error) => {
    console.error(error.stack);
    process.exitCode = 1;
  });
  const open = async (only) => {
    await tab.goto(`http://127.0.0.1:${server.address().port}/${only ? `?only=${only}` : mode === 'scene' || process.env.BARE ? '?bare' : ''}`);
    return tab.evaluate(() => window.ready);
  };
  const save = async (seconds, file) => {
    const jpeg = await tab.evaluate((at) => {
      render(at);
      return document.getElementById('c').toDataURL('image/jpeg', 0.93).split(',')[1];
    }, seconds);
    fs.writeFileSync(file, Buffer.from(jpeg, 'base64'));
  };

  if (mode === 'stills') {
    const [times, folder, only] = rest;
    const info = await open(only);
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(`${folder}.json`, JSON.stringify(info));
    console.log(info.pages, info.shots);
    fs.mkdirSync(folder, { recursive: true });
    for (const time of times.split(',')) await save(Number(time), path.join(folder, `${time.padStart(6, '0')}.jpg`));
  } else if (mode === 'scene') {
    const [folder] = rest;
    const info = await open();
    fs.mkdirSync(folder, { recursive: true });
    fs.writeFileSync(`${folder}.json`, JSON.stringify(info));
    for (const [i, { stop }] of info.stops.entries()) await save(stop - 1 / FPS, path.join(folder, `${i + 1}.jpg`));
    const places = {};
    for (const shot of await tab.evaluate(() => STORY.shots.map(({ n }) => n))) {
      const { layers, image } = await tab.evaluate((name) => packedSheet(name), shot);
      places[shot] = layers;
      if (image) fs.writeFileSync(path.join(folder, `${shot}.webp`), Buffer.from(image, 'base64'));
    }
    const paper = await tab.evaluate(() => (typeof PAPER === 'undefined' ? null : paperTile()));
    if (paper) fs.writeFileSync(path.join(folder, 'paper.webp'), Buffer.from(paper, 'base64'));
    fs.writeFileSync(path.join(folder, 'layers.json'), `${JSON.stringify(places)}\n`);
  } else {
    const [folder, part, parts] = rest;
    const info = await open();
    fs.mkdirSync(folder, { recursive: true });
    if (part === '0') fs.writeFileSync(`${folder}.json`, JSON.stringify(info));
    for (let i = 0; i < Math.round(info.total * FPS); i++) {
      if ((i >> 1) % Number(parts) === Number(part)) await save(i / FPS, path.join(folder, `${String(i).padStart(5, '0')}.jpg`));
    }
  }
} finally {
  await browser.close();
  server.close();
}
