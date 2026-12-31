import { createElement, type ComponentType } from 'react';
import { reportError } from '@shared/errors';
import WhenRead from '../components/WhenRead';
import { loadAppData } from './appData';
import { quietFor } from './touches';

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
  let timer: ReturnType<typeof setTimeout> | undefined;
  const next = () => {
    const wait = first - quietFor();
    if (wait > 0) {
      timer = setTimeout(next, wait);
      return;
    }
    const get = pending.shift();
    if (get) {
      try { get(); } catch (error) { reportError('lazy screen: preload', error); }
    }
    if (pending.length) timer = setTimeout(next, gap);
  };
  loadAppData().then(() => { if (!stopped) timer = setTimeout(next, first); }, error => {
    reportError('lazy screen: content', error);
  });
  return () => { stopped = true; clearTimeout(timer); };
}
