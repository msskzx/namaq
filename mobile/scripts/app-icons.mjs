import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { NIB_CENTRE, NIB_RADIUS, nibSvg } from '../src/lib/nibMark.ts';

const { chromium } = createRequire(import.meta.url)('playwright');

const SEA = '#215a76';
const CREAM = '#f6f3ea';
const NIGHT = '#0f2633';
const SAFE = 338;
const MASK = { show: '#ffffff', hide: '#000000' };

const TILE_SCALE = 0.86;

const placed = (glyph, scale) => `<g transform="translate(512 512) scale(${scale}) translate(-${NIB_CENTRE.x} -${NIB_CENTRE.y})">${nibSvg(MASK, glyph)}</g>`;
const full = (glyph, tile) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><rect width="1024" height="1024" fill="${tile}"/>${placed(glyph, TILE_SCALE)}</svg>`;
const rounded = (glyph, tile) => `<div style="width:100%;height:100%;border-radius:22.37%;overflow:hidden">${full(glyph, tile)}</div>`;
const fitted = glyph => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${placed(glyph, SAFE / NIB_RADIUS)}</svg>`;

const images = [
  { file: 'icon.png', size: 1024, art: full(CREAM, SEA) },
  { file: 'icon-dark.png', size: 1024, art: full(CREAM, NIGHT) },
  { file: 'icon-tinted.png', size: 1024, art: full('#ffffff', '#000000') },
  { file: 'favicon.png', size: 48, art: full(CREAM, SEA) },
  { file: 'android-icon-foreground.png', size: 1024, art: fitted(CREAM), clear: true },
  { file: 'android-icon-monochrome.png', size: 1024, art: fitted('#000000'), clear: true },
  { file: 'splash-icon.png', size: 1024, art: rounded(CREAM, SEA), clear: true },
  { file: 'splash-icon-dark.png', size: 1024, art: rounded(CREAM, SEA), clear: true },
];

const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const { file, size, art, clear } of images) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>svg{display:block;width:${size}px;height:${size}px}</style><body style="margin:0;width:${size}px;height:${size}px;background:transparent">${art}</body>`);
  await page.screenshot({ path: fileURLToPath(new URL(`../assets/${file}`, import.meta.url)), omitBackground: Boolean(clear) });
}
await browser.close();
