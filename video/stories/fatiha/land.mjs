import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');

const [W, H, LEFT] = [540, 960, -50];
const [ROAD_X, SKYLINE, LOWERED] = [236, 602, 130];

const hex = (colour) => [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16));
const mix = (a, b, t) => `#${hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;

const FIELDS = [[613, -40, 210, 2.2, 0.3], [619, 260, 470, 2.6, 0.3], [640, 90, 200, 2, 0.24], [668, 250, 330, 3, 0.24]];
const CLOUDS = [[-80, 470, 360, 9, 0.22], [210, 496, 330, 8, 0.26], [20, 520, 280, 6, 0.26], [250, 540, 260, 4, 0.24]];
const SLOPES = [[626, 150, 0.05, 'left'], [640, 322, 0.1, 'right'], [716, 112, 0.12, 'near'], [764, 362, 0.1, 'near']];

function drawing({ t, road }, mask) {
  const c = (night, day) => mix(night, day, t);
  const fade = (id, from, to, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${from}" x2="0" y2="${to}">${stops.map(([at, night, day]) => `<stop offset="${at}" stop-color="${c(night, day)}"/>`).join('')}</linearGradient>`;
  const defs = [
    fade('sky', 0, SKYLINE + LOWERED, [[0, '#0c1524', '#16293f'], [0.45, '#142338', '#274560'], [0.72, '#223a53', '#5b7484'], [0.88, '#3b5666', '#b59a86'], [1, '#5a7078', '#e6b98a']]),
    fade('ground', SKYLINE, H, [[0, '#47564f', '#8c8a62'], [0.16, '#394842', '#707650'], [0.5, '#25322f', '#4a5539'], [1, '#121a1b', '#232b20']]),
    fade('road', SKYLINE, H, [[0, '#8a8a7e', '#d8b98e'], [0.25, '#8d8a7a', '#c4a67c'], [0.65, '#6c695c', '#927a5a'], [1, '#45443c', '#4f4334']]),
    fade('left', 626, H, [[0, '#3c524e', '#7b7a50'], [0.35, '#253836', '#4b5238'], [1, '#101a1b', '#1d251c']]),
    fade('right', 640, H, [[0, '#344a47', '#6d6e49'], [0.35, '#213331', '#434a33'], [1, '#0f1819', '#1b231b']]),
    fade('near', 716, H, [[0, '#2a3f3c', '#565a3d'], [0.4, '#172726', '#2d3627'], [1, '#0b1213', '#141b16']]),
  ].join('');
  const region = (colour, shapes) => (mask ? shapes.replace(/ fill="[^"]*"/g, ` fill="${colour}"`).replace(/ opacity="[^"]*"/g, '') : shapes);
  const cloud = ([x, y, w, h, o]) => `<path d="M${x} ${y}C${x + w * 0.25} ${y - h} ${x + w * 0.6} ${y - h * 0.9} ${x + w} ${y - h * 0.1}C${x + w * 0.7} ${y + h * 0.35} ${x + w * 0.3} ${y + h * 0.3} ${x} ${y}Z" fill="${c('#70889a', '#f0cfa9')}" opacity="${o}"/>`;
  const field = ([y, x0, x1, h, o]) => `<path d="M${x0} ${y}C${x0 + (x1 - x0) * 0.22} ${y - h} ${x0 + (x1 - x0) * 0.55} ${y - h * 1.15} ${x1} ${y - h * 0.15}C${x0 + (x1 - x0) * 0.72} ${y + h * 0.55} ${x0 + (x1 - x0) * 0.35} ${y + h * 0.7} ${x0} ${y}Z" fill="${c('#17211f', '#39422b')}" opacity="${o}"/>`;
  const slope = ([y, x1, k, id]) => {
    const x0 = x1 < ROAD_X ? -2 : 442, w = x1 - x0;
    return `<path d="M${x0 < 0 ? -52 : 492} ${H + 2}V${y - 6}L${x0} ${y}C${x0 + w * 0.34} ${y + (H - y) * k} ${x0 + w * 0.62} ${y + (H - y) * 0.46} ${x1} ${H + 2}L${x0} ${H + 2}Z" fill="url(#${id})"/>`;
  };
  const strip = (left, right) => {
    const x = (k, y) => ROAD_X + k * (y - SKYLINE) + (k < 0 ? -0.6 : 0.6), end = H + 2;
    return `M${x(left, SKYLINE)} ${SKYLINE}L${x(right, SKYLINE)} ${SKYLINE}L${x(right, end)} ${end}L${x(left, end)} ${end}Z`;
  };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${LEFT} 0 ${W} ${H}" width="${W}" height="${H}"><defs>${defs}</defs>
${region('#000', `<rect x="${LEFT}" width="${W}" height="${H}" fill="url(#sky)"/>`)}
<g transform="translate(0 ${LOWERED})">
${region('#000', CLOUDS.map(cloud).join(''))}
${region('#0f0', `<rect x="${LEFT}" y="${SKYLINE}" width="${W}" height="${H - SKYLINE}" fill="url(#ground)"/>${FIELDS.map(field).join('')}`)}
${road ? region('#00f', `<path d="${strip(-0.25, 0.2)}" fill="${c('#111918', '#2c3422')}" opacity=".3"/><path d="${strip(-0.23, 0.18)}" fill="url(#road)"/><path d="${strip(-0.23, -0.2)}${strip(0.155, 0.18)}" fill="#4f4533" opacity=".25"/>`) : ''}
${region('#0f0', SLOPES.map(slope).join(''))}
</g></svg>`;
}

const [work] = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
const tab = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
for (const light of JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'lights.json'), 'utf8')))
  for (const road of [false, true])
    for (const mask of [false, true]) {
      await tab.setContent(`<body style="margin:0">${drawing({ ...light, road }, mask)}`);
      await tab.screenshot({ path: path.join(work, `${light.name}${road ? '-road' : ''}${mask ? '-mask' : ''}.png`) });
    }
await browser.close();
