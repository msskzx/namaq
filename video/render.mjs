import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..');
const args = process.argv.slice(2);
const flag = name => args.includes(`--${name}`);
const option = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : fallback; };

const FPS = Number(option('fps', 30));
const SECONDS = option('seconds') ? Number(option('seconds')) : Infinity;
const VIEW = { width: 405, height: 720, scale: 1080 / 405 };
const PORT = 20_997;
const WORK = path.join(here, '.work');
const FRAMES = path.join(WORK, 'frames');
const DIST = path.join(repo, 'mobile/dist-video');
const OUT = path.join(here, 'out');
const FILE = path.join(OUT, option('out', 'an-nur-24-40.mp4'));

const MOVE = 0.7;
const HOLD = 1.2;
const OPENING = 2;
const NIGHT_PARTS = 6.75;
const END_FADE = 4.65;
const OUTRO_FADE = 0.6;
const OUTRO_HOLD = 1.2;
const LOUDEST = 0.5;
const FADE_IN = 1.5;
const FADE_OUT = 0.6;
const SOUND = path.join(repo, 'mobile/assets/sea-ambience.wav');
const RATE = 48_000;
const GL = { linux: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], darwin: ['--use-angle=metal'] }[process.platform] ?? [];

async function sceneData() {
  const file = path.join(WORK, 'scene.mjs');
  await build({ entryPoints: [path.join(here, 'scene.ts')], bundle: true, format: 'esm', platform: 'node', outfile: file,
    tsconfig: path.join(repo, 'mobile/tsconfig.json'), logLevel: 'error' });
  return import(`${pathToFileURL(file).href}?at=${Date.now()}`);
}

const holdFor = page => (page.parts ? NIGHT_PARTS : { surface: OPENING, end: END_FADE }[page.layer] ?? HOLD);

function timeline(pages) {
  const marks = [];
  let t = 0;
  pages.forEach((page, i) => {
    marks.push({ from: t, to: t + holdFor(page), at: i });
    t += holdFor(page);
    if (i < pages.length - 1) { marks.push({ from: t, to: t + MOVE, at: i, next: i + 1 }); t += MOVE; }
  });
  const ease = x => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
  const pageAt = time => {
    const mark = marks.find(each => time < each.to) ?? marks.at(-1);
    return mark.next === undefined ? mark.at : mark.at + ease(Math.min(1, (time - mark.from) / MOVE));
  };
  return { length: t, pageAt };
}

async function serve() {
  if (flag('reuse') && fs.existsSync(path.join(DIST, 'index.html'))) console.log('Using the web build in mobile/dist-video.');
  else {
    console.log('Building the app for the web (about a minute)...');
    execFileSync('npx', ['expo', 'export', '--platform', 'web', '--output-dir', path.basename(DIST)], { cwd: path.join(repo, 'mobile'), stdio: ['ignore', 'ignore', 'inherit'] });
  }
  const server = spawn('node', [path.join(repo, 'e2e/serve.mjs'), DIST, String(PORT)], { cwd: repo, stdio: 'ignore' });
  process.on('exit', () => server.kill());
  for (let tries = 0; tries < 100; tries++) {
    if (await fetch(`http://127.0.0.1:${PORT}`).then(() => true, () => false)) return;
    await new Promise(done => setTimeout(done, 100));
  }
  throw new Error(`The web build did not start on port ${PORT}.`);
}

function volumes(levels, outroFrom) {
  let volume = 0;
  return levels.map((level, i) => {
    const target = i / FPS >= outroFrom ? 0 : LOUDEST * level;
    const step = (1 / FPS) * LOUDEST / (target > volume ? FADE_IN : (i / FPS >= outroFrom ? OUTRO_FADE + OUTRO_HOLD : FADE_OUT));
    volume = target > volume ? Math.min(target, volume + step) : Math.max(target, volume - step);
    return volume;
  });
}

function soundTrack(gains, file) {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', SOUND, '-f', 'f32le', '-ac', '2', '-ar', String(RATE), '-'], { maxBuffer: 1 << 30 });
  const loop = new Float32Array(raw.buffer, raw.byteOffset, raw.byteLength / 4);
  const samples = Math.round((gains.length / FPS) * RATE);
  const out = new Float32Array(samples * 2);
  for (let s = 0; s < samples; s++) {
    const f = (s / RATE) * FPS, i = Math.min(gains.length - 1, Math.floor(f)), j = Math.min(gains.length - 1, i + 1);
    const gain = gains[i] + (gains[j] - gains[i]) * (f - i);
    for (let c = 0; c < 2; c++) out[s * 2 + c] = loop[(s * 2 + c) % loop.length] * gain;
  }
  fs.writeFileSync(file, Buffer.from(out.buffer));
}

async function film({ pages, outro }) {
  const { length, pageAt } = timeline(pages);
  const sceneEnd = Math.min(SECONDS, length);
  const withOutro = !flag('no-outro') && SECONDS === Infinity;
  const total = sceneEnd + (withOutro ? OUTRO_FADE + OUTRO_HOLD : 0);
  const count = Math.round(total * FPS);
  console.log(`Filming ${count} frames (${total.toFixed(1)} s at ${FPS} fps).`);

  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: GL });
  const context = await browser.newContext({ viewport: { width: VIEW.width, height: VIEW.height }, deviceScaleFactor: VIEW.scale,
    colorScheme: 'dark', locale: 'ar', reducedMotion: 'no-preference' });
  await context.addInitScript(() => { localStorage.setItem('tour-seen', 'true'); localStorage.setItem('interests-asked', '1'); });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.clock.install();
  await page.goto(`http://127.0.0.1:${PORT}/scene?id=24%3A40&film=1${flag('half') ? '&full=0' : ''}`);
  await page.waitForFunction(() => document.querySelector('canvas') && typeof globalThis.seaSoundLevel === 'number', null, { timeout: 120_000 });
  await page.evaluate(() => document.fonts.ready);
  const pageHeight = await page.evaluate(() => {
    const scroller = [...document.querySelectorAll('div')].find(el => el.scrollHeight > el.clientHeight * 3 && getComputedStyle(el).overflowY !== 'visible');
    if (!scroller) throw new Error('The scene has no scrolling pages.');
    scroller.style.scrollSnapType = 'none';
    scroller.style.scrollBehavior = 'auto';
    globalThis.filmScroller = scroller;
    return scroller.clientHeight;
  });
  await page.clock.runFor(1500);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1000));
  await page.evaluate(() => {
    const waiting = [];
    globalThis.requestAnimationFrame = draw => waiting.push(draw);
    globalThis.drawFrame = () => { const now = performance.now(); for (const draw of waiting.splice(0)) draw(now); };
  });
  await page.clock.runFor(100);
  await page.evaluate(() => globalThis.drawFrame());
  if (withOutro) {
    await page.evaluate(({ code, logo, paper, ink, muted, ui }) => {
      const canvas = document.createElement('canvas');
      canvas.width = 1080; canvas.height = 1920;
      Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: '9999', opacity: '0' });
      document.body.appendChild(canvas);
      const draw = new Function(`${code}; return outro;`)();
      const image = new Image();
      image.src = logo;
      globalThis.showOutro = alpha => {
        canvas.style.opacity = String(alpha);
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, 1080, 1920);
        draw(ctx, image, { width: 1080, height: 1920, k: 1080 / 405, alpha: 1, paper, ink, muted, ui });
      };
      return image.decode();
    }, outro);
  }

  fs.rmSync(FRAMES, { recursive: true, force: true });
  fs.mkdirSync(FRAMES, { recursive: true });
  const levels = [];
  const began = Date.now();
  for (let i = 0; i < count; i++) {
    const time = i / FPS;
    const at = pageAt(Math.min(time, sceneEnd));
    const level = await page.evaluate(({ y, alpha }) => {
      const scroller = globalThis.filmScroller;
      if (Math.abs(scroller.scrollTop - y) > 0.25) { scroller.scrollTop = y; scroller.dispatchEvent(new Event('scroll')); }
      if (alpha !== null) globalThis.showOutro(alpha);
      return globalThis.seaSoundLevel;
    }, { y: at * pageHeight, alpha: time > sceneEnd ? Math.min(1, (time - sceneEnd) / OUTRO_FADE) : null });
    await page.clock.runFor(Math.round(((i + 1) * 1000) / FPS) - Math.round((i * 1000) / FPS));
    await page.evaluate(() => globalThis.drawFrame());
    levels.push(level);
    await page.screenshot({ path: path.join(FRAMES, `${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 95 });
    if (i % (FPS * 5) === 0) console.log(`  ${(time).toFixed(0)} s of ${total.toFixed(0)} (${((Date.now() - began) / 1000).toFixed(0)} s so far)`);
  }
  await browser.close();
  if (errors.length) throw new Error(`The scene raised errors while filming:\n${errors.join('\n')}`);
  return volumes(levels, withOutro ? sceneEnd : Infinity);
}

async function encode(gains) {
  const audio = path.join(WORK, 'sound.f32');
  soundTrack(gains, audio);
  fs.mkdirSync(OUT, { recursive: true });
  execFileSync('ffmpeg', ['-v', 'error', '-y',
    '-framerate', String(FPS), '-i', path.join(FRAMES, '%05d.jpg'),
    '-f', 'f32le', '-ar', String(RATE), '-ac', '2', '-i', audio,
    '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,noise=alls=3:allf=t,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-b:v', '14M', '-maxrate', '16M', '-bufsize', '28M',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', FILE], { stdio: 'inherit' });
  console.log(`Saved ${path.relative(repo, FILE)} (${(fs.statSync(FILE).size / 1e6).toFixed(1)} MB).`);
}

const LEVELS = path.join(WORK, 'volumes.json');
fs.mkdirSync(WORK, { recursive: true });
if (!flag('encode-only')) {
  const scene = await sceneData();
  await serve();
  fs.writeFileSync(LEVELS, JSON.stringify(await film(scene)));
}
await encode(JSON.parse(fs.readFileSync(LEVELS, 'utf8')));
process.exit(0);
