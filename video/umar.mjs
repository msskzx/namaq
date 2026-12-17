import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..');
const args = process.argv.slice(2);
const flag = name => args.includes(`--${name}`);
const option = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : fallback; };

const FPS = 30;
const SECONDS = option('seconds') ? Number(option('seconds')) : Infinity;
const VIEW = { width: 405, height: 720, scale: 1080 / 405 };
const PORT = 20_998;
const WORK = path.join(here, '.work-umar');
const FRAMES = path.join(WORK, 'frames');
const DIST = path.join(repo, 'mobile/dist-video');
const OUT = path.join(here, 'out');
const FILE = path.join(OUT, option('out', 'umar-scene.mp4'));
const VOICE = option('voice', path.join(os.homedir(), 'Library/Mobile Documents/com~apple~CloudDocs/نمق/تسجيلات/عمر بن الخطاب - نسبه.m4a'));
const STILLS = option('stills')?.split(',').map(Number);
const BASE = option('base', `http://127.0.0.1:${PORT}`);
const OUTRO_FADE = 0.6;
const OUTRO_HOLD = 1.2;
const GL = { linux: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], darwin: ['--use-angle=metal'] }[process.platform] ?? [];

async function sceneData() {
  const file = path.join(WORK, 'scene.mjs');
  await build({ entryPoints: [path.join(here, 'umarScene.ts')], bundle: true, format: 'esm', platform: 'node', outfile: file,
    tsconfig: path.join(repo, 'mobile/tsconfig.json'), logLevel: 'error' });
  return import(`${pathToFileURL(file).href}?at=${Date.now()}`);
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

async function film({ length, outro }) {
  const sceneEnd = Math.min(STILLS ? Math.max(...STILLS) + 0.1 : SECONDS, length);
  const withOutro = !flag('no-outro') && SECONDS === Infinity && !STILLS;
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
  await page.addInitScript(() => {
    const waiting = [];
    globalThis.requestAnimationFrame = draw => waiting.push(draw);
    globalThis.drawFrame = () => { const now = performance.now(); for (const draw of waiting.splice(0)) draw(now); };
  });
  await page.goto(`${BASE}/scene?id=umar&film=1${flag('grid') ? '&grid=1' : ''}`);
  await page.evaluate(() => document.fonts.ready);
  await page.clock.runFor(2000);
  await page.clock.pauseAt(await page.evaluate(() => Date.now() + 100));
  await page.evaluate(() => {
    globalThis.hideSplash = () => {
      const slogan = [...document.querySelectorAll('div')].find(el => el.childElementCount === 0 && el.textContent === 'العلم قبل القول والعمل');
      let cover = slogan?.parentElement?.parentElement;
      if (cover && getComputedStyle(cover).position === 'absolute' && cover.getBoundingClientRect().height >= innerHeight - 1) cover.style.setProperty('display', 'none', 'important');
    };
  });
  let mounted = false;
  for (let k = 0; k < 400 && !mounted; k++) {
    await page.clock.runFor(1);
    mounted = await page.evaluate(() => { globalThis.drawFrame(); globalThis.hideSplash(); return document.body.innerText.includes('نَسَبُهُ'); });
  }
  if (!mounted) throw new Error('The Umar scene did not mount.');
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
  if (STILLS) fs.mkdirSync(path.join(OUT, 'stills'), { recursive: true });
  else {
    fs.rmSync(FRAMES, { recursive: true, force: true });
    fs.mkdirSync(FRAMES, { recursive: true });
  }
  const began = Date.now();
  for (let i = 0; i < count; i++) {
    const time = i / FPS;
    if (time > sceneEnd && withOutro) await page.evaluate(alpha => globalThis.showOutro(alpha), Math.min(1, (time - sceneEnd) / OUTRO_FADE));
    if (i > 0) await page.clock.runFor(Math.round((i * 1000) / FPS) - Math.round(((i - 1) * 1000) / FPS));
    await page.evaluate(() => { globalThis.drawFrame(); globalThis.hideSplash(); });
    if (STILLS) {
      const still = STILLS.find(at => Math.round(at * FPS) === i);
      if (still !== undefined) await page.screenshot({ path: path.join(OUT, 'stills', `${option('out', 'umar')}-${still}.png`), scale: 'css' });
    } else await page.screenshot({ path: path.join(FRAMES, `${String(i).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 95 });
    if (i % (FPS * 5) === 0) console.log(`  ${time.toFixed(0)} s of ${total.toFixed(0)} (${((Date.now() - began) / 1000).toFixed(0)} s so far)`);
  }
  await browser.close();
  if (errors.length) throw new Error(`The scene raised errors while filming:\n${errors.join('\n')}`);
  return total;
}

function encode(total, audioFilter) {
  if (!fs.existsSync(VOICE)) throw new Error(`The recording is not at ${VOICE}; pass --voice <file>.`);
  fs.mkdirSync(OUT, { recursive: true });
  execFileSync('ffmpeg', ['-v', 'error', '-y',
    '-framerate', String(FPS), '-i', path.join(FRAMES, '%05d.jpg'),
    '-i', VOICE,
    '-filter_complex', `${audioFilter.replace(/\[0:a\]/g, '[1:a]')};[out]apad=whole_dur=${total.toFixed(3)}[voice]`,
    '-map', '0:v', '-map', '[voice]',
    '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,noise=alls=3:allf=t,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-b:v', '14M', '-maxrate', '16M', '-bufsize', '28M',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', FILE], { stdio: 'inherit' });
  console.log(`Saved ${path.relative(repo, FILE)} (${(fs.statSync(FILE).size / 1e6).toFixed(1)} MB).`);
}

fs.mkdirSync(WORK, { recursive: true });
const scene = await sceneData();
const TOTAL = path.join(WORK, 'total.json');
if (STILLS) {
  if (!option('base')) await serve();
  await film(scene);
  process.exit(0);
}
if (!flag('encode-only')) {
  await serve();
  fs.writeFileSync(TOTAL, JSON.stringify(await film(scene)));
}
encode(JSON.parse(fs.readFileSync(TOTAL, 'utf8')), scene.audioFilter);
process.exit(0);
