import type { ImageSourcePropType } from 'react-native';
import type { ReactElement } from 'react';

export type Box = { x: number; y: number; width: number; height: number };
export type Picture = { ground: string } & ({ image: ImageSourcePropType } | { drawing: ReactElement });
export type Growth = { id: string; key: string; picture: Picture; box: Box };
type Cover = { picture: () => Picture; measure: (done: (box: Box) => void) => void };
type Stage = {
  busy: () => boolean;
  holds: (box: Box) => boolean;
  grow: (growth: Growth, open: () => void) => void;
  uncover: (growth: Growth) => void;
  shrink: (growth: Growth, leave: () => void) => void;
};

const KEPT = 8;

const covers = new Map<string, Set<Cover>>();
const opened = new Map<string, Growth>();
let stage: Stage | undefined;
let count = 0;

export function noteStage(next: Stage) {
  stage = next;
  return () => { if (stage === next) stage = undefined; };
}

export function noteCover(id: string, cover: Cover) {
  const same = covers.get(id) ?? new Set<Cover>();
  covers.set(id, same.add(cover));
  return () => { same.delete(cover); };
}

function onScreen(id: string, done: (seen?: { cover: Cover; box: Box }) => void) {
  const all = [...(covers.get(id) ?? [])];
  let left = all.length;
  let found = false;
  if (!left) { done(); return; }
  all.forEach(cover => cover.measure(box => {
    left--;
    if (found) return;
    found = !!stage?.holds(box);
    if (found) done({ cover, box });
    else if (!left) done();
  }));
}

export function openFromCover(id: string, open: (from?: string) => void) {
  if (stage?.busy()) return;
  onScreen(id, seen => {
    if (stage?.busy()) return;
    if (!stage || !seen) { open(); return; }
    const from = `${id}~${++count}`;
    const growth = { id, key: from, picture: seen.cover.picture(), box: seen.box };
    opened.set(from, growth);
    if (opened.size > KEPT) opened.delete(opened.keys().next().value!);
    stage.grow(growth, () => {
      if (covers.get(id)?.size) open(from);
      else stage?.uncover(growth);
    });
  });
}

export function placeNow({ id }: Growth, done: (box?: Box) => void) {
  onScreen(id, seen => done(seen?.box));
}

export function pageDrawn(from?: string) {
  const growth = from ? opened.get(from) : undefined;
  if (growth) stage?.uncover(growth);
}

export function leaveToCover(from: string | undefined, leave: () => void) {
  if (stage?.busy()) return;
  const growth = from ? opened.get(from) : undefined;
  if (!growth || !stage) { leave(); return; }
  opened.delete(from!);
  stage.shrink(growth, leave);
}
