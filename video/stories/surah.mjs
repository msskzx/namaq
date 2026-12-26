import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { build } from 'esbuild';
import { LIVE, STYLES } from './styles.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const [story, coverPage] = process.argv.slice(2);
const SECONDS = 8;
const here = import.meta.dirname;
const scene = path.join(here, '../../shared/scenes/drawn', `${story}.json`);
const app = path.join(here, '../../mobile/assets/scenes');
const work = path.join(here, '../.work', `${story}-scene`);
const { pages, ...rest } = JSON.parse(fs.readFileSync(scene, 'utf8'));
fs.rmSync(work, { recursive: true, force: true });
fs.mkdirSync(work, { recursive: true });

const { outputFiles: live } = await build(LIVE);
const read = (file) => fs.readFileSync(path.join(here, file), 'utf8');
const scripts = ['core.js', `styles/${STYLES[story]}.js`, 'pen.js', 'sheets.js', `${story}/story.js`].map(read);
const browser = await chromium.launch({ args: ['--disable-gpu'], executablePath: process.env.CHROMIUM });
const veils = [];
try {
  const tab = await browser.newPage();
  tab.on('pageerror', (error) => {
    console.error(error.stack);
    process.exitCode = 1;
  });
  await tab.addScriptTag({ content: [live[0].text, ...scripts, 'const DRAWN = Object.fromEntries(Object.entries(LAYERS).map(([name, make]) => [name, make()]));'].join('\n') });
  const places = {};
  for (const name of await tab.evaluate(() => Object.keys(LAYERS))) {
    const { layers, image } = await tab.evaluate((sheet) => { LAYERS[sheet] = () => DRAWN[sheet]; return packedSheet(sheet); }, name);
    places[name] = layers;
    if (image) fs.writeFileSync(path.join(work, `${name}.webp`), Buffer.from(image, 'base64'));
  }
  fs.writeFileSync(path.join(work, 'layers.json'), JSON.stringify(places));
  for (const [i, { darkInk }] of pages.entries()) {
    const { veil, jpeg } = await tab.evaluate(([id, at, dark]) => {
      const { frame, begin, length, picture } = LIVE.LIVE_SHOTS[id][at];
      const x = cv(W, H, { alpha: false });
      frame(canvasPen(x, Object.values(DRAWN)[picture]), { grown: begin + length, length, clock: 0, wind: 0 });
      return { veil: veilUnder(x.c, dark), jpeg: x.c.toDataURL('image/jpeg', 0.93).split(',')[1] };
    }, [story, i, darkInk]);
    veils.push(veil);
    fs.writeFileSync(path.join(work, `${i + 1}.jpg`), Buffer.from(jpeg, 'base64'));
  }
} finally {
  await browser.close();
}

const total = pages.length * SECONDS;
fs.writeFileSync(`${work}.json`, JSON.stringify({ starts: pages.map((_, i) => i * SECONDS), old: total, clock: Array.from({ length: total * 10 + 1 }, (_, i) => i / 10) }));
fs.writeFileSync(scene, `${JSON.stringify({ ...rest, pages: pages.map((page, i) => ({ ...page, start: i * SECONDS, stop: (i + 1) * SECONDS, veil: veils[i] })) }, null, 1)}\n`);
const run = (command, ...args) => execFileSync(command, args, { stdio: 'inherit', env: { ...process.env, FILM: `${work}.json` } });
run('node', path.join(here, 'describe.mjs'), story, `${work}.json`, coverPage);
run('ffmpeg', '-v', 'error', '-y', '-i', path.join(work, `${coverPage}.jpg`), '-vf', 'scale=720:-2', '-q:v', '5', path.join(app, `${story}.jpg`));
run('python3', path.join(here, story, 'sound.py'), `${work}.wav`, String(total));
run('ffmpeg', '-v', 'error', '-y', '-i', `${work}.wav`, '-c:a', 'aac', '-b:a', '64k', '-ac', '1', path.join(app, `${story}.m4a`));
