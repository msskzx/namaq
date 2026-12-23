import type { Href } from 'expo-router';

export const SLIDE_MS = 500;
export const NEVER_SHOWN_MS = 1000;

let opening: string | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

const releaseIn = (ms: number) => {
  clearTimeout(timer);
  timer = setTimeout(() => { opening = null; }, ms);
};

function pageOf(href: Href) {
  if (typeof href === 'string') return href;
  const { seed: _, ...params } = (href.params ?? {}) as Record<string, unknown>;
  return JSON.stringify([href.pathname, params]);
}

// see docs/plans/links-stay-in-tab.md
export function openOnce(href: Href, open: () => void) {
  const page = pageOf(href);
  if (page === opening) return;
  opening = page;
  releaseIn(NEVER_SHOWN_MS);
  open();
}

export const pageShown = () => { if (opening !== null) releaseIn(SLIDE_MS); };
