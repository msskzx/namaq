// See docs/feature-map.md, "Rules".
const { DatabaseSync } = process.getBuiltinModule('node:sqlite');
import fs from 'node:fs';
import path from 'node:path';
import { SCREENS, urlNamed } from './featureMap.mjs';

export const DAY = '2026-12-01T08:00:00+02:00';
const TRIES_PER_SHAPE = 2;

export const RULE_PERSON = 'A person\'s name opens their page wherever it shows';
export const RULE_PAGE = 'A battle or a story opens its own page, never a sheet or a page built for the place';

/** Screens whose drawing picks a person on a tap and opens their page from «ترجمته» instead (owner, 2026-12-04, relations page). */
export const PICKS = new Map([
  ['الصلات', 'a tap walks the ring to that person; «ترجمته» under the drawing opens the page'],
  ['شبكة الصلات', 'a tap lights the person\'s ties (owner, 2026-12-04); «ترجمته» under the drawing opens the page'],
]);

/**
 * The sira stories page names al-Bukhari's chapters, some after a battle: such a card opens that very chapter, whose page
 * leads to the battle with «صفحة الغزوة» (owner, 2026-12-23).
 */
const CHAPTERS = { screen: 'قصص السيرة', path: '/story-chapter' };
const opensItsChapter = (screenName, text, went) => screenName === CHAPTERS.screen && went.path === CHAPTERS.path && went.name === text;

const PAGE_OF = { person: '/person', battle: '/battle', story: '/story', scene: '/scene' };

export const bare = text => text.replace(/[ً-ٰٟـ]/g, '').replace(/ﷺ|عليهما? السلام|رضي الله عنهما?/g, '')
  .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/[«»():،.]/g, ' ').replace(/\s+/g, ' ').trim();

/** Every name the app shows for a thing that has its own page: a person (two words at least), a battle, a sira story. */
export function itemNames(repo) {
  const names = new Map();
  const add = (kind, slug, ...shown) => {
    for (const name of shown.filter(Boolean)) {
      const key = bare(name);
      if (kind === 'person' && key.split(' ').length < 2) continue;
      if (!names.has(key)) names.set(key, []);
      names.get(key).push({ kind, slug });
    }
  };
  const db = new DatabaseSync(path.join(repo, '.cache/graph/phone/namaq.db'), { readOnly: true });
  try {
    for (const { id, biography } of db.prepare('SELECT person AS id, biography FROM app_biography').all()) {
      const { name, vowelled } = JSON.parse(biography);
      add('person', JSON.parse(id)[1], name, vowelled);
    }
    for (const { event, label, category } of db.prepare("SELECT event, label, category FROM history_event WHERE category = 'battle' OR event IN (SELECT event FROM story)").all()) {
      add(category === 'battle' ? 'battle' : 'story', JSON.parse(event)[1], label);
    }
  } finally {
    db.close();
  }
  for (const [title, slug] of sceneTitles(repo)) names.get(title)?.push({ kind: 'scene', slug });
  return names;
}

/** The drawn scenes that have a title of their own, each by its title. */
export function sceneTitles(repo) {
  const scenes = path.join(repo, 'shared/scenes/drawn');
  return new Map(fs.readdirSync(scenes).filter(each => each.endsWith('.json'))
    .map(file => JSON.parse(fs.readFileSync(path.join(scenes, file), 'utf8')))
    .filter(({ title }) => title).map(({ id, title }) => [bare(title), id]));
}

/**
 * What a name may open. The hero's name on a scene's poster is that card's title, so it may open that same scene and no
 * other (owner, 2026-12-28); anywhere else the name opens its own page.
 */
export const mayOpen = ({ key, poster }, { names, titles }) => {
  const own = names.get(key);
  return poster && titles.has(poster) ? [...own, { kind: 'scene', slug: titles.get(poster) }] : own;
};

/**
 * The texts on the screen that are a whole name, each with what a finger can do about it: the control it sits in, or the
 * control nearby that names it: within six levels up, or anywhere in the name's card and the row under that card (a feed
 * card's «افتح ترجمة …», however deep the card draws the name). A choice in a question, a row to put in order (a tap opens its hint)
 * and a picked name in a field are marked. A name that starts the heading of a scene's poster carries the title of the one
 * scene that the poster's own link opens.
 */
const namesOnScreen = (page, keys) => page.evaluate(({ list, bareSource }) => {
  const bareOf = new Function(`return ${bareSource}`)();
  const wanted = new Set(list);
  const TAPPABLE = '[role="button"], [role="link"], [role="tab"], a[href], button';
  const labelOf = el => bareOf((el.getAttribute('aria-label') ?? el.innerText ?? ''));
  const owns = (label, key) => {
    const at = label.indexOf(key);
    if (at === -1) return false;
    const before = label.slice(0, at).trim();
    return !before || /^افتح( ترجمة)?$/.test(before) || before.split(' ').length <= 2;
  };
  const OPENS_SCENE = bareOf('افتح مشهد');
  const posterLink = (el, key) => {
    const heading = el.closest('[role="heading"][aria-label], :is(h1, h2, h3)[aria-label]');
    if (!heading || !`${labelOf(heading)} `.startsWith(`${key} `)) return null;
    const links = [...heading.parentElement.querySelectorAll(TAPPABLE)];
    return links.length === 1 && labelOf(links[0]).startsWith(`${OPENS_SCENE} `) ? links[0] : null;
  };
  let next = Number(document.body.dataset.crawlNext ?? 0);
  const mark = el => {
    el.dataset.crawl ??= String(next++);
    return el.dataset.crawl;
  };
  const found = [];
  for (const el of document.querySelectorAll('#root div, #root span, #root text, #root tspan')) {
    if (el.closest('[aria-hidden="true"]') || [...el.children].some(child => child.textContent.trim())) continue;
    const key = bareOf(el.textContent);
    if (!key || !wanted.has(key)) continue;
    const box = el.getBoundingClientRect();
    if (!box.width || !box.height) continue;
    let line = el;
    while (line.tagName === 'SPAN' && line.parentElement) line = line.parentElement;
    if (line !== el && line.textContent.trim() !== el.textContent.trim()) continue;
    let around = el;
    while (around.parentElement && around.innerText.length < 80) around = around.parentElement;
    const item = { key, text: el.textContent.trim(), around: around.innerText.replace(/\s+/g, ' ').slice(0, 160) };
    const tap = el.closest(TAPPABLE);
    if (tap) {
      const label = labelOf(tap);
      if (tap.hasAttribute('aria-selected') || tap.hasAttribute('aria-checked') || tap.dataset.testid === 'order-row') item.choice = true;
      else if (!owns(label, key)) item.action = label;
      found.push({ ...item, id: mark(tap), shape: `${tap.getAttribute('role')}|${tap.className}` });
      continue;
    }
    const field = el.parentElement && [...el.parentElement.querySelectorAll(TAPPABLE)].some(control => labelOf(control) === bareOf(`إزالة ${el.textContent}`));
    if (field) continue;
    const opens = posterLink(el, key);
    if (opens) item.poster = labelOf(opens).slice(OPENS_SCENE.length + 1);
    let via = opens;
    const post = el.closest('[data-testid="card"], [data-testid="feed-card"], [data-testid="inner-card"]')?.parentElement;
    const near = (up, depth) => depth < 6 || (post?.contains(up) ?? false);
    for (let up = el.parentElement, depth = 0; up && up.id !== 'root' && near(up, depth) && !via; up = up.parentElement, depth++) {
      via = [...up.querySelectorAll(TAPPABLE)].find(control => !control.closest('[aria-hidden="true"]') && owns(labelOf(control), key)) ?? null;
    }
    found.push({ ...item, id: via ? mark(via) : null, via: !!via, shape: `${via ? `via|${via.className}` : 'text'}|${el.className}` });
  }
  document.body.dataset.crawlNext = String(next);
  return found;
}, { list: keys, bareSource: bare.toString() });

/** What #root holds, and how many loaders show (`LoadingDots` is labelled «جارٍ التحميل»). */
const drawn = page => page.evaluate(() => {
  const root = document.querySelector('#root');
  const loaders = document.querySelectorAll('[role="progressbar"], [aria-label="جارٍ التحميل"]').length;
  return `${root?.innerText.length ?? 0}|${root?.querySelectorAll('*').length ?? 0}|${loaders}`;
});

/** A screen still opening (the splash, then a first frame) can hold still for half a second, so a settled one holds for a full second. */
const STILL_READS = 4;

/** Waits until the screen has stopped drawing: the network is idle, no loader shows, and #root is the same for a second. */
const settle = async page => {
  await page.waitForLoadState('networkidle').catch(() => {});
  let last = '';
  let still = 0;
  for (let look = 0; look < 40 && still < STILL_READS; look++) {
    await page.waitForTimeout(250);
    const now = await drawn(page);
    still = now === last && now.endsWith('|0') ? still + 1 : 0;
    last = now;
  }
};

async function openScreen(page, url) {
  await page.goto(url);
  await page.locator('#root > *').first().waitFor();
  await settle(page);
}

async function* scrolled(page, keys, look) {
  for (let scroll = 0; scroll < 15; scroll++) {
    await look?.();
    yield await namesOnScreen(page, keys);
    const moved = await page.evaluate(() => {
      const scrollers = [...document.querySelectorAll('#root div')].filter(el => !el.closest('[aria-hidden="true"]')
        && el.scrollHeight > el.clientHeight + 4 && /(auto|scroll)/.test(getComputedStyle(el).overflowY));
      const main = scrollers.sort((a, b) => b.clientHeight - a.clientHeight)[0];
      if (!main) return false;
      const top = main.scrollTop;
      main.scrollTop += main.clientHeight * 0.8;
      return main.scrollTop !== top;
    });
    if (!moved) return;
    await page.waitForTimeout(250);
  }
}

/** Where a tap on it went: a screen with its slug and name, a sheet, or nowhere. */
async function tapAndSee(page, id) {
  const before = page.url();
  const target = page.locator(`[data-crawl="${id}"]`).first();
  try {
    await target.scrollIntoViewIfNeeded({ timeout: 10_000 });
    await target.click({ timeout: 10_000 });
  } catch {
    return { stuck: true };
  }
  await settle(page);
  if (page.url() !== before) {
    const after = new URL(page.url());
    return { path: after.pathname.replace(/\/\([^)]+\)/g, ''), slug: after.searchParams.get('slug') ?? after.searchParams.get('id'), name: after.searchParams.get('name') };
  }
  return { sheet: await page.evaluate(() => !!document.querySelector('[role="dialog"]:not([aria-hidden="true"] *), [aria-modal="true"]')) };
}

/**
 * Opens one screen of the map with its sample on the given day, finds every name of a thing with a page, and taps them.
 * `look` runs at each step of the first scroll down the screen, before any tap.
 */
export async function crawlScreen(page, screen, { names, titles, day = DAY, look }) {
  const keys = [...names.keys()];
  const url = urlNamed(screen.name);
  await page.clock.setFixedTime(new Date(day));
  await openScreen(page, url);
  const own = new URL(page.url()).searchParams.get('slug');
  const seen = new Map();
  for await (const found of scrolled(page, keys, look)) for (const item of found) seen.set(`${item.key}|${item.id ?? item.shape}`, item);
  const findings = [];
  const tries = new Map();
  for (const item of seen.values()) {
    const things = mayOpen(item, { names, titles });
    if (item.choice || item.action || things.some(thing => thing.slug === own)) continue;
    if (!item.id) { findings.push({ ...item, things, went: null }); continue; }
    const shape = `${things[0].kind}|${item.shape}`;
    if ((tries.get(shape) ?? 0) >= TRIES_PER_SHAPE) continue;
    tries.set(shape, (tries.get(shape) ?? 0) + 1);
    let went = { stuck: true };
    for (let attempt = 0; attempt < 2 && went.stuck; attempt++) {
      await openScreen(page, url);
      if (attempt) await page.waitForTimeout(1500);
      let again = null;
      for await (const found of scrolled(page, keys)) if ((again = found.find(each => each.key === item.key && each.shape === item.shape && each.poster === item.poster && each.id))) break;
      if (again) went = await tapAndSee(page, again.id);
    }
    findings.push({ ...item, things, went });
  }
  return findings;
}

const SCREEN_AT = new Map(SCREENS.map(screen => [screen.file.replace(/^\(tabs\)\/\([^)]+\)\//, ''), screen.name]));
const screenAt = pathname => SCREEN_AT.get(pathname.replace(/^\//, '')) ?? SCREEN_AT.get(pathname.replace(/^\//, '').replace(/\/[^/]+$/, '/[slug]')) ?? pathname;

/** What the findings on one screen break, by rule: «screen: name, what a tap on it does». */
export function broken(screenName, findings) {
  const out = { [RULE_PERSON]: [], [RULE_PAGE]: [] };
  for (const { key, text, things, went, via } of findings) {
    const rule = things[0].kind === 'person' ? RULE_PERSON : RULE_PAGE;
    const said = `${screenName}: «${key}»`;
    if (!went) out[rule].push(`${said} is plain text`);
    else if (went.stuck) out[rule].push(`${said} could not be found again and tapped`);
    else if (went.path) {
      if (!opensItsChapter(screenName, text, went) && !things.some(thing => PAGE_OF[thing.kind] === went.path && thing.slug === went.slug)) out[rule].push(`${said} opens ${screenAt(went.path)}`);
    } else if (went.sheet) out[rule].push(`${said} opens a sheet of its own`);
    else if (!PICKS.has(screenName)) out[rule].push(via ? `${said} is plain text, and the control that names it opens nothing` : `${said} opens nothing`);
  }
  return out;
}

export const CRAWLED = SCREENS.filter(screen => !screen.covers && !screen.unlinked && !urlNamed(screen.name).includes('['));
