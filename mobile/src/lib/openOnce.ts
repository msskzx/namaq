import { Keyboard } from 'react-native';
import type { Href } from 'expo-router';

export const SLIDE_MS = 500;
export const NEVER_SHOWN_MS = 5000;

let opening: string | null = null;
let shown = false;
let timer: ReturnType<typeof setTimeout> | undefined;

const releaseIn = (ms: number) => {
  clearTimeout(timer);
  timer = setTimeout(() => { opening = null; }, ms);
};

export const askedNow = () => ({ asked: String(Date.now()) });

function pageOf(href: Href) {
  if (typeof href === 'string') return href;
  const { seed: _seed, asked: _asked, cover: _cover, ...params } = (href.params ?? {}) as Record<string, unknown>;
  return JSON.stringify([href.pathname, params]);
}

// see docs/plans/links-stay-in-tab.md
export function openOnce(href: Href, open: () => void) {
  const page = pageOf(href);
  if (page === opening) return;
  opening = page;
  shown = false;
  releaseIn(NEVER_SHOWN_MS);
  Keyboard.dismiss();
  open();
}

export function pageShown() {
  if (opening === null || shown) return;
  shown = true;
  releaseIn(SLIDE_MS);
}
