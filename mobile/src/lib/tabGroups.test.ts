import { describe, expect, it } from 'vitest';
import { hasPagesAbove, noteOpenTab, openPage, sideRowOf, TAB_HOME, tabFor, tapOnOpen } from './tabGroups';

describe('tab groups', () => {
  it('names the open tab and the page on top of it', () => {
    expect(openPage(['(tabs)', '(quran)', 'branches'])).toEqual({ tab: '(quran)', page: 'branches' });
    expect(openPage(['(tabs)', '(quran)', 'quran'])).toEqual({ tab: '(quran)', page: 'quran' });
    expect(openPage(['(tabs)', '(home)', 'search'])).toEqual({ tab: '(home)', page: 'search' });
    expect(openPage(['(tabs)', '(library)', 'book'])).toEqual({ tab: '(library)', page: 'book' });
    expect(openPage(['(tabs)', '(home)', 'utilities'])).toEqual({ tab: '(home)', page: 'utilities' });
    expect(openPage(['(tabs)', '(read)', 'read'])).toEqual({ tab: '(read)', page: 'read' });
    expect(openPage(['(tabs)', '(hadith)', 'prophets', '[slug]'])).toEqual({ tab: '(hadith)', page: 'prophets/[slug]' });
  });

  it('takes a stack with no page named as its first page', () => {
    expect(openPage(['(tabs)', '(home)'])).toEqual({ tab: '(home)', page: 'index' });
    expect(openPage(['(tabs)', '(quran)'])).toEqual({ tab: '(quran)', page: 'quran' });
    expect(openPage(['(tabs)', '(library)'])).toEqual({ tab: '(library)', page: 'books' });
    expect(openPage(['(tabs)', '(read)'])).toEqual({ tab: '(read)', page: 'read' });
    expect(openPage(['(tabs)', '(quizzes)'])).toEqual({ tab: '(quizzes)', page: 'quizzes' });
    expect(openPage(['(tabs)', '(scenes)'])).toEqual({ tab: '(scenes)', page: 'scenes' });
    expect(openPage(['(tabs)'])).toEqual({ tab: '(home)', page: 'index' });
  });

  it('scrolls a tab\'s first page to the top on a tap of its open button, and takes any page above it back to that first page (owner, 2026-12-03, as iOS does)', () => {
    for (const tab of Object.keys(TAB_HOME)) expect(tapOnOpen(tab, openPage(['(tabs)', tab]).page)).toBe('top');
    expect(tapOnOpen('(quran)', 'branches')).toBe('root');
    expect(tapOnOpen('(home)', 'search')).toBe('root');
    expect(tapOnOpen('(hadith)', 'prophets/[slug]')).toBe('root');
  });
});

describe('the side list of a tablet lying down', () => {
  it('lights the section of the page open, quizzes and tools too', () => {
    expect(sideRowOf('(home)', 'index')).toBe('index');
    expect(sideRowOf('(home)', 'tools')).toBe('tools');
    expect(sideRowOf('(quizzes)', 'quizzes')).toBe('quizzes');
    expect(sideRowOf('(library)', 'books')).toBe('tools');
    expect(sideRowOf('(read)', 'read')).toBe('quran');
    expect(sideRowOf('(hadith)', 'prophets/[slug]')).toBe('hadith');
  });
});

describe('a bar button brings back the tab last open under it (owner, 2026-12-13)', () => {
  it('reopens the mushaf or the library when it was the last page under the lit button, and the tab itself after', () => {
    noteOpenTab('(quran)');
    noteOpenTab('(read)');
    noteOpenTab('(home)');
    expect(tabFor('(quran)')).toBe('(read)');
    noteOpenTab('(library)');
    noteOpenTab('(quran)');
    expect(tabFor('(home)')).toBe('(library)');
    expect(tabFor('(quran)')).toBe('(quran)');
    expect(tabFor('(hadith)')).toBe('(hadith)');
  });

  it('pops a tab back to its first page only when pages sit above it (a pop with nothing above raised «POP_TO_TOP was not handled», owner 2026-12-16)', () => {
    const tabs = (home: number) => ({ routes: [{ name: '(home)', state: { routes: Array.from({ length: home }, () => ({})) } }, { name: '(read)' }] });
    expect(hasPagesAbove(tabs(2), '/')).toBe(true);
    expect(hasPagesAbove(tabs(1), '/')).toBe(false);
    expect(hasPagesAbove(tabs(2), '/read')).toBe(false);
    expect(hasPagesAbove(undefined, '/')).toBe(false);
  });
});
