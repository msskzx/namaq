import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Href } from 'expo-router';
import { NEVER_SHOWN_MS, SLIDE_MS, askedNow, openOnce, pageShown } from './openOnce';

const steps = vi.hoisted(() => [] as string[]);
vi.mock('react-native', () => ({ Keyboard: { dismiss: () => steps.push('keyboard closed') } }));

const person = (slug: string) => ({ pathname: '/person', params: { slug } }) as unknown as Href;
const question = (kind: string, seed: string) => ({ pathname: '/quiz/science', params: { id: 'quran', kind, seed } }) as unknown as Href;

let opened: Href[] = [];
const press = (href: Href) => openOnce(href, () => opened.push(href));

beforeEach(() => { vi.useFakeTimers(); opened = []; pageShown('home'); });
afterEach(() => { vi.advanceTimersByTime(NEVER_SHOWN_MS); vi.useRealTimers(); });

describe('opening a page', () => {
  it('opens a page once when its link is pressed twice before the page shows', () => {
    press(person('umar'));
    press(person('umar'));
    expect(opened).toEqual([person('umar')]);
  });

  it('drops the second press of a slow page, handled only once the page is drawn', () => {
    press(person('umar'));
    vi.advanceTimersByTime(NEVER_SHOWN_MS - 1);
    pageShown('person');
    pageShown('person');
    vi.advanceTimersByTime(SLIDE_MS - 1);
    press(person('umar'));
    expect(opened).toHaveLength(1);
  });

  it('opens the same page again after it has slid in', () => {
    press(person('umar'));
    pageShown('person');
    vi.advanceTimersByTime(SLIDE_MS);
    press(person('umar'));
    expect(opened).toHaveLength(2);
  });

  it('opens the page again when the reader went back early and pressed its link once more', () => {
    press(person('umar'));
    pageShown('person');
    pageShown('home');
    press(person('umar'));
    expect(opened).toHaveLength(2);
  });

  it('keeps a second destination guarded when an earlier navigation finishes first', () => {
    press(person('umar'));
    press(person('hafsah'));
    pageShown('umar');
    pageShown('hafsah');
    press(person('hafsah'));
    expect(opened).toEqual([person('umar'), person('hafsah')]);
  });

  it('takes a link that carries the time of its press for one page', () => {
    const year = (n: string) => ({ pathname: '/atlas', params: { year: n, ...askedNow() } }) as unknown as Href;
    press(year('5'));
    vi.advanceTimersByTime(80);
    press(year('5'));
    press(year('6'));
    expect(opened).toHaveLength(2);
  });

  it('closes the keyboard first, or the iPhone opens it again on the way back to a search', () => {
    steps.length = 0;
    openOnce(person('umar'), () => steps.push('page opened'));
    expect(steps).toEqual(['keyboard closed', 'page opened']);
  });

  it('opens another page at once, also on the same screen', () => {
    press(person('umar'));
    press(person('hafsah'));
    expect(opened).toEqual([person('umar'), person('hafsah')]);
  });

  it('takes two draws of one quiz link for one page, and another kind for another', () => {
    press(question('virtue', '1'));
    press(question('virtue', '2'));
    press(question('kunya', '3'));
    expect(opened).toEqual([question('virtue', '1'), question('kunya', '3')]);
  });

  it('lets a page that never showed be asked for again', () => {
    press(person('umar'));
    vi.advanceTimersByTime(NEVER_SHOWN_MS);
    press(person('umar'));
    expect(opened).toHaveLength(2);
  });
});
