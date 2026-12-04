import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { HAND_PAGERS, LANE_USERS, PAGER, STAYS, TO_MOVE, type Patterns } from './onePager.allow';

// see docs/records/R0078-a-pager-keeps-its-neighbours-mounted.md
const ROOT = join(__dirname, '..');
const APP = 'mobile/src';
const PATTERNS: Record<keyof Patterns, RegExp> = {
  pagingEnabled: /\bpagingEnabled\b/g,
  snapToInterval: /\bsnapToInterval\b/g,
  snapToOffsets: /\bsnapToOffsets\b/g,
  'Gesture.Pan(': /\bGesture\.Pan\(/g,
  'Gesture.Fling(': /\bGesture\.Fling\(/g,
  'PanResponder.create': /\bPanResponder\.create\b/g,
  PanGestureHandler: /\bPanGestureHandler\b/g,
  FlingGestureHandler: /\bFlingGestureHandler\b/g,
  onMoveShouldSetResponder: /\bonMoveShouldSetResponder(Capture)?\b/g,
  onResponderMove: /\bonResponderMove\b/g,
  onResponderRelease: /\bonResponderRelease\b/g,
  onTouchMove: /\bonTouchMove(Capture)?\b/g,
  onTouchEnd: /\bonTouchEnd(Capture)?\b/g,
};

function walk(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).flatMap(name => {
    const path = `${dir}/${name}`;
    if (statSync(join(ROOT, path)).isDirectory()) return walk(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

const withoutComments = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
const files = walk(APP).map(path => ({ path, text: withoutComments(readFileSync(join(ROOT, path), 'utf8')) }));

const found = (text: string): Patterns => Object.fromEntries(
  (Object.keys(PATTERNS) as (keyof Patterns)[]).map(name => [name, text.match(PATTERNS[name])?.length ?? 0] as const).filter(([, n]) => n > 0),
);

describe('a page-to-page swipe goes through ui/Pager', () => {
  it('lists every way to swipe in the app, each file with its reason, and nothing more', () => {
    const allowed = { ...TO_MOVE, ...STAYS };
    const seen = Object.fromEntries(files.map(({ path, text }) => [path, found(text)] as const).filter(([, counts]) => Object.keys(counts).length));
    const listed = Object.fromEntries(Object.entries(allowed).map(([path, entry]) => [path, entry.counts]));
    expect(seen, 'A sideways page turn uses ui/Pager. Any other swipe, drag or paging list gets a line with its reason in shared/onePager.allow.ts (STAYS); TO_MOVE only shrinks.').toEqual(listed);
  });

  it('gives every allowed file a reason, and keeps the two lists apart', () => {
    for (const [path, entry] of Object.entries({ ...TO_MOVE, ...STAYS })) expect(entry.reason.trim(), path).not.toBe('');
    expect(Object.keys(TO_MOVE).filter(path => path in STAYS)).toEqual([]);
    expect(STAYS[PAGER].counts.pagingEnabled).toBe(1);
  });

  it('lets the hand-made pagers be used only where they are today', () => {
    for (const [name, { importers }] of Object.entries(HAND_PAGERS)) {
      const base = name.split('/').pop()!;
      expect(existsSync(join(ROOT, APP, `${name}.tsx`)), name).toBe(true);
      const users = files.filter(({ text }) => new RegExp(`from '[^']*/${base}'`).test(text)).map(({ path }) => path).sort();
      expect(users, `${name} turns pages by hand; a new screen uses ui/Pager`).toEqual([...importers].sort());
    }
    const lanes = files.filter(({ text }) => /import[^;]*\bLane\b[^;]*from '[^']*\/TreeCard'/.test(text)).map(({ path }) => path).sort();
    expect(lanes, 'TreeCard\'s lane swipe serves TreePager only').toEqual([...LANE_USERS].sort());
  });

  it('adds no pager or carousel package to the app', () => {
    const { dependencies = {}, devDependencies = {} } = JSON.parse(readFileSync(join(ROOT, 'mobile/package.json'), 'utf8'));
    expect(Object.keys({ ...dependencies, ...devDependencies }).filter(name => /pager|carousel|swiper/i.test(name))).toEqual([]);
  });
});
