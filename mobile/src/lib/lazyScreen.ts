import { createElement, type ComponentType } from 'react';
import { reportError } from '@shared/errors';
import WhenRead from '@/components/WhenRead';
import { loadAppData } from './appData';

type Screen = ComponentType<object>;
type Loader = () => { default: Screen };

const pending: (() => Screen)[] = [];

export function lazyScreen(load: Loader, { warm = true } = {}): Screen {
  let screen: Screen | undefined;
  const get = () => (screen ??= load().default);
  if (warm) pending.push(get);
  return function LazyScreen(props: object) {
    return createElement(WhenRead, { draw: () => createElement(get(), props) });
  };
}

export function warmScreens(first: number, gap = 120) {
  let stopped = false;
  let start: ReturnType<typeof setTimeout> | undefined;
  const next = () => {
    if (stopped) return;
    const get = pending.shift();
    if (!get) return;
    try { get(); } catch (error) { reportError('lazy screen: preload', error); }
    setTimeout(next, gap);
  };
  loadAppData().then(() => { if (!stopped) start = setTimeout(next, first); }, error => reportError('lazy screen: content', error));
  return () => { stopped = true; clearTimeout(start); };
}
