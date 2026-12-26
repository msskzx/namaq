import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { beforeEach, expect, it, vi } from 'vitest';
import { useSceneListen, type SceneListen } from './useSceneListen';

const phone = vi.hoisted(() => ({ now: null as { range: { from: string; to: string }; key: string; playing: boolean } | null }));
const shown = vi.hoisted(() => ({ rest: false }));
vi.mock('../settings', () => ({ restOfAyahShown: { get: () => shown.rest, set: (to: boolean) => { shown.rest = to; } } }));
vi.mock('../mushaf', () => ({ ayahCounts: new Map([[2, 286], [93, 11]]) }));
vi.mock('../listen', () => ({
  readListening: () => phone.now, useListening: () => phone.now, stopListening: () => { phone.now = null; },
  listen: (from: string, to: string) => { phone.now = { range: { from, to }, key: from, playing: true }; },
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let scene: SceneListen;
const show = (next: SceneListen) => { scene = next; };
type PageOf = { keys: string[]; page?: number; next?: string[] };
function Page({ keys, page, next }: PageOf) { show(useSceneListen(keys, page, next)); return null; }

function read(...first: [string[], number?, string[]?]) {
  const root = createRoot(document.createElement('div'));
  const turnTo = (keys: string[], page?: number, next?: string[]) => act(() => root.render(<Page keys={keys} page={page} next={next} />));
  turnTo(...first);
  return turnTo;
}

beforeEach(() => { phone.now = null; shown.rest = false; });

it('a page plays its own ayat and no further, and turning to another ayah stops it', () => {
  const turnTo = read(['93:1', '93:2']);
  act(() => scene.toggle());
  expect(phone.now?.range).toEqual({ from: '93:1', to: '93:2' });
  turnTo(['93:3']);
  expect(phone.now).toBeNull();
});

it('an ayah told over several pages plays on, and the way to its rest is pointed at once only', () => {
  const turnTo = read(['2:261'], 0, ['2:261']);
  act(() => scene.toggle());
  turnTo(['2:261'], 0, ['2:261']);
  expect(scene.pointsOn).toBe(true);
  turnTo(['2:261'], 1, ['2:261']);
  expect(scene.playing).toBe(true);
  expect(scene.pointsOn).toBe(false);
  act(() => scene.toggle());
  turnTo(['2:261'], 1, ['2:261']);
  act(() => scene.toggle());
  turnTo(['2:261'], 1, ['2:261']);
  expect(scene.playing).toBe(true);
  expect(scene.pointsOn).toBe(false);
});

it('a recitation started elsewhere is left alone when the page turns', () => {
  const turnTo = read(['93:1']);
  phone.now = { range: { from: '2:1', to: '2:286' }, key: '2:1', playing: true };
  turnTo(['93:2']);
  expect(phone.now).not.toBeNull();
});

it('a page whose ayat do not follow each other has nothing to play in one go', () => {
  read(['2:1', '93:1']);
  expect(scene.able).toBe(false);
});
