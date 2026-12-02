import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { leafKey, useCloseOnLeave } from './routeLeaf';

type Nav = { index?: number; routes: { key: string; name?: string; params?: object; state?: Nav }[] };
const nav = vi.hoisted(() => ({ state: undefined as unknown }));
vi.mock('expo-router', () => ({ useRootNavigationState: () => nav.state }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const tabs = (quiz: Nav['routes'][number]): Nav => ({
  index: 0,
  routes: [{ key: 'tabs-root', state: { index: 1, routes: [{ key: 'home-tab' }, { key: 'quiz-tab', state: { index: 0, routes: [quiz] } }] } }],
});

const roots: (() => void)[] = [];
afterEach(() => { roots.splice(0).forEach(unmount => unmount()); });

function openSheet() {
  const closed = vi.fn();
  const Probe = () => { useCloseOnLeave(closed); return null; };
  const root = createRoot(document.createElement('div'));
  const show = () => act(() => root.render(<Probe />));
  show();
  roots.push(() => act(() => root.unmount()));
  return { closed, show };
}

describe('leafKey', () => {
  it('follows the focused route down to the page on screen', () => {
    expect(leafKey(tabs({ key: 'quiz-1' }))).toBe('quiz-1');
  });

  it('is empty before navigation is ready', () => {
    expect(leafKey(undefined)).toBeUndefined();
  });
});

describe('an open sheet', () => {
  it('closes when a link opens another page under it', () => {
    nav.state = tabs({ key: 'quiz-1', name: 'quiz' });
    const sheet = openSheet();
    nav.state = { index: 0, routes: [{ key: 'tabs-root', state: { index: 0, routes: [{ key: 'home-tab', state: { index: 0, routes: [{ key: 'person-7', name: 'person' }] } }] } }] };
    sheet.show();
    expect(sheet.closed).toHaveBeenCalledOnce();
  });

  it('closes when the same page opens again for another person', () => {
    nav.state = tabs({ key: 'person-1', name: 'person', params: { slug: 'a' } });
    const sheet = openSheet();
    nav.state = tabs({ key: 'person-2', name: 'person', params: { slug: 'b' } });
    sheet.show();
    expect(sheet.closed).toHaveBeenCalledOnce();
  });

  it('stays open when the page under it only changes its own params', () => {
    nav.state = tabs({ key: 'book-1', name: 'book', params: { printed: '12' } });
    const sheet = openSheet();
    nav.state = tabs({ key: 'book-1', name: 'book', params: {} });
    sheet.show();
    expect(sheet.closed).not.toHaveBeenCalled();
  });
});
