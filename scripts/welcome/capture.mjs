import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.argv[2] ?? 'http://127.0.0.1:8082';
const OUT = new URL('../../mobile/assets/welcome/', import.meta.url).pathname;
const [WIDTH, HEIGHT, SCALE] = [440, 956, 3];
const PEOPLE = ['prophet-muhammad', 'aisha-bint-abi-bakr', 'hafsa-bint-umar', 'abu-bakr-as-siddiq', 'umar-ibn-al-khattab'].join();
const AYAH = { left: 50, top: 880, width: 1222, height: 1045, firstLine: 176, firstWords: 312 };
const INK = { dark: { ink: [255, 255, 255], channel: 2, none: 50, full: 245 }, light: { ink: [24, 27, 18], channel: 0, none: 236, full: 36 } };

const asWebp = (page, png) => page.evaluate(async png => {
  const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
  const canvas = Object.assign(document.createElement('canvas'), { width: picture.width, height: picture.height });
  canvas.getContext('2d').drawImage(picture, 0, 0);
  return canvas.toDataURL('image/webp', 0.8).split(',')[1];
}, png.toString('base64'));

const wordsAlone = (page, png, scheme) => page.evaluate(async ({ png, ayah, look }) => {
  const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
  const canvas = Object.assign(document.createElement('canvas'), { width: ayah.width, height: ayah.height });
  const drawing = canvas.getContext('2d');
  drawing.drawImage(picture, -ayah.left, -ayah.top);
  const cut = drawing.getImageData(0, 0, ayah.width, ayah.height);
  for (let i = 0; i < cut.data.length; i += 4) {
    const [x, y] = [i / 4 % ayah.width, Math.floor(i / 4 / ayah.width)];
    const drawn = y < ayah.firstLine && x >= ayah.firstWords ? 0 : (cut.data[i + look.channel] - look.none) / (look.full - look.none);
    cut.data.set([...look.ink, 255 * Math.min(1, Math.max(0, drawn))], i);
  }
  drawing.putImageData(cut, 0, 0);
  return canvas.toDataURL('image/webp', 0.9).split(',')[1];
}, { png: png.toString('base64'), ayah: AYAH, look: INK[scheme] });

const SHOTS = [
  { name: 'mushaf', path: '/mushaf?at=9:40', crop: [0, 280, 440, 655] },
  { name: 'ayah', path: '/ayah?key=9:40', crop: [0, 60, 440, 365] },
  { name: 'person', path: '/person?slug=abu-bakr-as-siddiq', crop: [0, 45, 440, 110] },
  { name: 'ties', path: `/ties?slugs=${PEOPLE}`, crop: [20, 313, 400, 307] },
  { name: 'map', path: '/atlas', crop: [0, 0, 440, 956] },
];

mkdirSync(OUT, { recursive: true });
const ONLY = (process.argv[3] ?? '').split(',').filter(Boolean);
const browser = await chromium.launch();
await Promise.all(['dark', 'light'].map(async scheme => {
  for (const { name, path, crop: [left, top, width, height] } of SHOTS) {
    if (ONLY.length && !ONLY.includes(name)) continue;
    const context = await browser.newContext({ viewport: { width: WIDTH, height: HEIGHT }, colorScheme: scheme, locale: 'ar', deviceScaleFactor: SCALE });
    await context.addInitScript(() => { localStorage.setItem('interests-asked', '1'); localStorage.setItem('hints-seen', '["sceneUp","sceneTouch","hold","twice"]'); });
    const page = await context.newPage();
    await page.goto(BASE + path);
    await page.waitForTimeout(8000);
    const shot = await page.screenshot({ clip: { x: left, y: top, width, height } });
    writeFileSync(`${OUT}${name}-${scheme}.webp`, Buffer.from(await asWebp(page, shot), 'base64'));
    if (name === 'mushaf') writeFileSync(`${OUT}lifted-${scheme}.webp`, Buffer.from(await wordsAlone(page, shot, scheme), 'base64'));
    await context.close();
  }
}));
await browser.close();
