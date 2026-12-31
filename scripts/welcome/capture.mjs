import { mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.argv[2] ?? 'http://127.0.0.1:8082';
const OUT = new URL('../../mobile/assets/welcome/', import.meta.url).pathname;
const [WIDTH, HEIGHT, SCALE] = [440, 956, 3];
const PEOPLE = ['prophet-muhammad', 'aisha-bint-abi-bakr', 'hafsa-bint-umar', 'abu-bakr-as-siddiq', 'umar-ibn-al-khattab'].join();
const SCENE_PAGE = 5;
const SCENE_HEIGHT = 748;

const turnTo = (page, at) => page.evaluate(at => {
  const pages = [...document.querySelectorAll('*')].filter(e => e.scrollHeight > e.clientHeight + 800 && e.clientHeight > 600 && getComputedStyle(e).overflowY === 'auto').pop();
  pages.scrollTop = pages.clientHeight * at;
}, at);

const asWebp = (page, png) => page.evaluate(async png => {
  const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob());
  const canvas = Object.assign(document.createElement('canvas'), { width: picture.width, height: picture.height });
  canvas.getContext('2d').drawImage(picture, 0, 0);
  return canvas.toDataURL('image/webp', 0.8).split(',')[1];
}, png.toString('base64'));

const SHOTS = [
  { name: 'mushaf', path: '/mushaf?at=9:40', crop: [0, 280, 440, 655] },
  { name: 'ayah', path: '/ayah?key=9:40', crop: [0, 60, 440, 365] },
  { name: 'person', path: '/person?slug=abu-bakr-as-siddiq', crop: [0, 45, 440, 110] },
  { name: 'ties', path: `/ties?slugs=${PEOPLE}`, crop: [20, 313, 400, 307] },
  { name: 'map', path: '/atlas?year=2', crop: [0, 0, 440, 956], then: page => page.mouse.click(60, 560) },
  { name: 'scene', path: '/scene?id=castle', tall: SCENE_HEIGHT, crop: [0, 78, 440, SCENE_HEIGHT - 78], schemes: ['dark'], then: page => turnTo(page, SCENE_PAGE) },
];

mkdirSync(OUT, { recursive: true });
const ONLY = (process.argv[3] ?? '').split(',').filter(Boolean);
const browser = await chromium.launch();
await Promise.all(['dark', 'light'].map(async scheme => {
  for (const { name, path, crop: [left, top, width, height], schemes, tall = HEIGHT, then } of SHOTS) {
    if ((ONLY.length && !ONLY.includes(name)) || schemes && !schemes.includes(scheme)) continue;
    const context = await browser.newContext({ viewport: { width: WIDTH, height: tall }, colorScheme: scheme, locale: 'ar', deviceScaleFactor: SCALE });
    await context.addInitScript(() => { localStorage.setItem('interests-asked', '1'); localStorage.setItem('hints-seen', '["sceneUp","sceneTouch","hold","twice"]'); });
    const page = await context.newPage();
    await page.goto(BASE + path);
    await page.waitForTimeout(8000);
    await then?.(page);
    await page.waitForTimeout(4000);
    const shot = await page.screenshot({ clip: { x: left, y: top, width, height } });
    writeFileSync(`${OUT}${name}${schemes ? '' : `-${scheme}`}.webp`, Buffer.from(await asWebp(page, shot), 'base64'));
    await context.close();
  }
}));
await browser.close();
