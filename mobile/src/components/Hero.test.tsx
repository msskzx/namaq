import { act, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { light } from '../lib/palette';
import { BattleHero, StoryHero, type HeroProps } from './Hero';

vi.mock('react-native', () => ({
  View: ({ children }: { children?: ReactNode }) => children ?? null,
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const roots: (() => void)[] = [];
afterEach(() => roots.splice(0).forEach(unmount => unmount()));

function show(node: ReactNode) {
  const host = document.createElement('div');
  const root = createRoot(host);
  act(() => root.render(node));
  roots.push(() => act(() => root.unmount()));
  return host;
}

describe('a story or battle hero', () => {
  it('draws nothing while no visualisation is registered for the slug', () => {
    expect(show(<StoryHero slug="khandaq" palette={light} />).textContent).toBe('');
    expect(show(<BattleHero slug="badr" palette={light} />).textContent).toBe('');
  });

  it('draws the registered visualisation for its slug, with the palette', () => {
    const seen: HeroProps[] = [];
    const Drawn = (props: HeroProps) => { seen.push(props); return 'drawn'; };
    const host = show(<StoryHero slug="khandaq" palette={light} registry={{ khandaq: Drawn }} />);
    expect(host.textContent).toBe('drawn');
    expect(seen).toEqual([{ slug: 'khandaq', palette: light }]);
    expect(show(<BattleHero slug="badr" palette={light} registry={{ khandaq: Drawn }} />).textContent).toBe('');
  });
});
