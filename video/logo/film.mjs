import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { build } from 'esbuild';

const { chromium } = createRequire(import.meta.url)('playwright');

const here = import.meta.dirname;
const out = path.join(here, '../out');
const work = path.join(here, '../.work/logo');
const FPS = 30;
const SHAPES = { tall: [1080, 1920], square: [1080, 1080], wide: [1920, 1080] };

const cut = ['short', 'social'].find((name) => process.argv.includes(`--${name}`));
const [shape, mode = 'film', times] = process.argv.slice(2).filter((word) => !word.startsWith('--'));
if (!SHAPES[shape] || !['film', 'clear', 'stills'].includes(mode) || (mode === 'stills' && !times)) {
  console.error('node film.mjs tall|square|wide [film|clear|stills <seconds,…>] [--short|--social]');
  process.exit(1);
}
const [width, height] = SHAPES[shape];

const { outputFiles } = await build({
  stdin: { contents: `export * from './sea'`, resolveDir: here, loader: 'ts' },
  bundle: true,
  write: false,
  format: 'iife',
  globalName: 'sea',
  tsconfigRaw: {},
});
const font = (file) => fs.readFileSync(path.join(here, '../../mobile/assets/fonts', file)).toString('base64');

function run(command, args) {
  const { status } = spawnSync(command, args, { stdio: 'inherit' });
  if (status) process.exit(status);
}

const browser = await chromium.launch({ args: ['--disable-gpu'], executablePath: process.env.CHROMIUM });
let frames;
try {
  const page = await browser.newPage();
  page.on('pageerror', (error) => {
    throw error;
  });
  await page.setContent(`<canvas id="c" width="${width}" height="${height}"></canvas>`);
  await page.addScriptTag({ content: outputFiles[0].text });
  await page.evaluate(
    (files) =>
      Promise.all(
        Object.entries(files).map(async ([weight, data]) => {
          const face = new FontFace('Am', `url(data:font/ttf;base64,${data})`, { weight });
          document.fonts.add(await face.load());
        }),
      ),
    { 400: font('Amiri-Regular.ttf'), 700: font('Amiri-Bold.ttf') },
  );
  const { seconds, clock } = await page.evaluate(
    (name) => (name ? { seconds: sea.CUTS[name].film.at(-1), clock: sea.CUTS[name] } : { seconds: sea.LOGO_SEA_SECONDS }),
    cut,
  );
  frames = path.join(work, `${shape}-${mode}${cut ? `-${cut}` : ''}`);
  fs.rmSync(frames, { recursive: true, force: true });
  fs.mkdirSync(frames, { recursive: true });
  const moments = mode === 'stills' ? times.split(',').map(Number) : Array.from({ length: Math.round(seconds * FPS) }, (_, i) => i / FPS);
  for (const [i, t] of moments.entries()) {
    const data = await page.evaluate(
      (o) => {
        const canvas = document.getElementById('c');
        sea.drawLogoSea(canvas.getContext('2d'), { ...o, t: o.cut ? sea.fullTime(o.t, o.cut) : o.t });
        return canvas.toDataURL('image/png').split(',')[1];
      },
      { width, height, t, cut, font: 'Am', clear: mode === 'clear' },
    );
    fs.writeFileSync(path.join(frames, `${String(i).padStart(4, '0')}.png`), Buffer.from(data, 'base64'));
  }
  if (mode !== 'stills') {
    fs.mkdirSync(out, { recursive: true });
    const name = `logo-sea-${shape}${cut ? `-${cut}` : ''}`;
    const sound = path.join(frames, 'sea.wav');
    run('python3', [path.join(here, 'sound.py'), sound, String(seconds), ...(clock ? [JSON.stringify(clock)] : [])]);
    const input = ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(frames, '%04d.png'), '-i', sound];
    const video = 'scale=out_color_matrix=bt709:out_range=tv';
    const colour = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv'];
    if (mode === 'film') {
      run('ffmpeg', [...input, '-vf', `${video},format=yuv420p`, ...colour, '-c:v', 'libx264', '-preset', 'medium', '-crf', '14', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', path.join(out, `${name}.mp4`)]);
    } else {
      run('ffmpeg', [...input, '-vf', `${video},format=yuva444p10le`, ...colour, '-c:v', 'prores_ks', '-profile:v', '4444', '-alpha_bits', '16', '-c:a', 'pcm_s16le', '-shortest', path.join(out, `${name}-clear.mov`)]);
    }
  }
} finally {
  await browser.close();
}
console.log(frames);
