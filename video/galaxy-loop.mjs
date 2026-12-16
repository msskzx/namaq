import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pathToFileURL } from 'node:url';
import { build } from 'esbuild';
import { chromium } from 'playwright';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '..');
const args = process.argv.slice(2);
const flag = name => args.includes(`--${name}`);
const option = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : fallback; };

const FPS = 30;
const LOOP = Number(option('seconds', 15));
const BLEND = 1;
const VIEW = { width: 405, height: 720, scale: 1080 / 405 };
const PORT = 20_998;
const WORK = path.join(here, '.work-galaxy');
const FRAMES = path.join(WORK, 'frames');
const DIST = path.join(repo, 'mobile/dist-video');
const BOX = path.join(WORK, 'box.json');
const FILE = path.join(here, 'out', option('out', 'rahman-galaxy-loop.mp4'));
const GL = { linux: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], darwin: ['--use-angle=metal'] }[process.platform] ?? [];

async function serve() {
  if (!(flag('reuse') && fs.existsSync(path.join(DIST, 'index.html')))) {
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

async function look() {
  const file = path.join(WORK, 'galaxy.mjs');
  await build({ entryPoints: [path.join(here, 'galaxy.ts')], bundle: true, format: 'esm', platform: 'node', outfile: file,
    tsconfig: path.join(repo, 'mobile/tsconfig.json'), logLevel: 'error' });
  return import(`${pathToFileURL(file).href}?at=${Date.now()}`);
}

async function page2() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || undefined, args: GL });
  const context = await browser.newContext({ viewport: { width: VIEW.width, height: VIEW.height }, deviceScaleFactor: VIEW.scale,
    colorScheme: 'light', locale: 'ar', reducedMotion: 'no-preference' });
  await context.addInitScript(() => { localStorage.setItem('tour-seen', 'true'); localStorage.setItem('interests-asked', '1'); });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`http://127.0.0.1:${PORT}/scenes`);
  await page.getByRole('link', { name: 'افتح مشهد الرحمن' }).click();
  await page.getByText(/حديثًا من الصحيحين/).last().waitFor({ timeout: 60_000 });
  await page.evaluate(() => document.fonts.ready);
  const turned = await page.waitForFunction(() => {
    const scroller = [...document.querySelectorAll('div')].find(el => el.scrollHeight > el.clientHeight * 3 && getComputedStyle(el).overflowY !== 'visible');
    if (!scroller) return false;
    const box = document.querySelector('[aria-label*="مجرة"]')?.getBoundingClientRect();
    if (box && box.top >= 0 && box.bottom <= innerHeight) return true;
    scroller.scrollTop = scroller.clientHeight;
    scroller.dispatchEvent(new Event('scroll'));
    return false;
  }, null, { timeout: 60_000, polling: 500 });
  await turned.dispose();
  const galaxy = page.getByRole('img', { name: /مجرة/ });
  await galaxy.locator('canvas').waitFor({ timeout: 60_000 });
  await page.waitForTimeout(500);
  const box = await galaxy.evaluate(el => {
    for (const child of el.children) child.style.visibility = 'hidden';
    const { x, y, width, height } = el.getBoundingClientRect();
    return { x, y, width, height };
  });
  await page.screenshot({ path: path.join(WORK, 'page.png'), type: 'png' });
  fs.writeFileSync(BOX, JSON.stringify(box));
  await film(page, box);
  await browser.close();
  if (errors.length) throw new Error(`The scene raised errors:\n${errors.join('\n')}`);
}

async function film(page, box) {
  const g = await look();
  const k = VIEW.scale;
  const [w, h] = [box.width, box.height];
  const radius = g.galaxyRadius(w, h);
  await page.evaluate(({ sksl, width, height }) => {
    const kit = globalThis.CanvasKit;
    const element = document.createElement('canvas');
    element.width = width; element.height = height;
    const surface = kit.MakeWebGLCanvasSurface(element);
    const effect = kit.RuntimeEffect.Make(sksl, error => { throw new Error(error); });
    globalThis.drawGalaxy = ({ uniforms, scale, small, big, dots, ink }) => {
      const canvas = surface.getCanvas();
      canvas.clear(kit.TRANSPARENT);
      canvas.save();
      canvas.scale(scale, scale);
      const paint = new kit.Paint();
      paint.setShader(effect.makeShader(uniforms));
      canvas.drawPaint(paint);
      for (const [points, size] of [[small, dots.small], [big, dots.big]]) {
        const pen = new kit.Paint();
        pen.setAntiAlias(true);
        pen.setColor(kit.parseColorString(ink));
        pen.setAlphaf(dots.ink);
        pen.setStyle(kit.PaintStyle.Stroke);
        pen.setStrokeWidth(size);
        pen.setStrokeCap(kit.StrokeCap.Round);
        canvas.drawPoints(kit.PointMode.Points, points, pen);
      }
      canvas.restore();
      surface.flush();
      return element.toDataURL('image/png');
    };
  }, { sksl: g.GALAXY_SKSL, width: Math.round(w * k), height: Math.round(h * k) });
  const count = Math.round((LOOP + BLEND) * FPS);
  fs.rmSync(FRAMES, { recursive: true, force: true });
  fs.mkdirSync(FRAMES, { recursive: true });
  for (let i = 0; i < count; i++) {
    const t = (i / FPS) * g.TIME_SCALE;
    const stars = g.bulge(t, w / 2, h / 2, radius);
    const pick = big => stars.filter(star => star.big === big).flatMap(star => [star.x, star.y]);
    const url = await page.evaluate(input => globalThis.drawGalaxy(input), {
      uniforms: Object.values(g.galaxyUniforms(w, h, t, 1 / k)).flat(), scale: k, small: pick(false), big: pick(true),
      dots: g.BULGE_DOTS, ink: g.RAHMAN_ART.table });
    fs.writeFileSync(path.join(FRAMES, `${String(i).padStart(5, '0')}.png`), Buffer.from(url.split(',')[1], 'base64'));
    if (i % (FPS * 5) === 0) console.log(`  ${(i / FPS).toFixed(0)} s of ${LOOP + BLEND}`);
  }
}

function encode(box) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  const at = `${Math.round(box.x * VIEW.scale)}:${Math.round(box.y * VIEW.scale)}`;
  const graph = [
    `[0:v][1:v]overlay=${at}:shortest=1,format=rgb24,split=3[a][b][c]`,
    `[a]trim=start=${LOOP}:end=${LOOP + BLEND},setpts=PTS-STARTPTS[tail]`,
    `[b]trim=start=0:end=${BLEND},setpts=PTS-STARTPTS[head]`,
    `[tail][head]xfade=transition=fade:duration=${BLEND}:offset=0,trim=end=${BLEND}[seam]`,
    `[c]trim=start=${BLEND}:end=${LOOP},setpts=PTS-STARTPTS[body]`,
    `[seam][body]concat=n=2:v=1:a=0,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709[out]`,
  ].join(';');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-loop', '1', '-framerate', String(FPS), '-i', path.join(WORK, 'page.png'), '-framerate', String(FPS), '-i', path.join(FRAMES, '%05d.png'),
    '-filter_complex', graph, '-map', '[out]', '-an',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-c:v', 'libx264', '-preset', 'slow', '-profile:v', 'high', '-b:v', '14M', '-maxrate', '16M', '-bufsize', '28M',
    '-movflags', '+faststart', FILE], { stdio: 'inherit' });
  console.log(`Saved ${path.relative(repo, FILE)} (${(fs.statSync(FILE).size / 1e6).toFixed(1)} MB).`);
}

fs.mkdirSync(WORK, { recursive: true });
if (!flag('encode-only')) {
  await serve();
  await page2();
}
encode(JSON.parse(fs.readFileSync(BOX, 'utf8')));
process.exit(0);
