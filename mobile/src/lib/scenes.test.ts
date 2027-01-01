import { describe, expect, it, vi } from 'vitest';
import { DARK_SEA_KEY } from '@shared/quran/scenes/darkSea';
import { RAHMAN_KEY } from '@shared/quran/scenes/rahman';
import { GAMES } from '@shared/play/games';
import { THINGS } from '@shared/play/hear';
import { LETTERS } from '@shared/play/letters';
import { plainSpelling } from '@shared/quran/searchText';
import { normalizeWord } from '@shared/quran/normalize';
import { BOOK_SCENES } from '@shared/scenes/drawn';
import { shownText } from '@shared/scenes/drawn/words';
import { ayahOf } from './branches';
import { sceneCover } from './coverWords';
import { drawnText } from './drawnText';
import { allScenes } from './links';
import { isTold, shownProphets } from './prophets';
import { heldSections, noteSceneOpened, pickedItems, shownItems, shownScenes, unopenedFirst } from './scenes';
import { openedScenes } from './settings';

const build = vi.hoisted(() => ({ store: false }));
vi.mock('./storeBuild', () => ({ get STORE_BUILD() { return build.store; } }));

describe('the search and filter of «المشاهد»', () => {
  it('puts every scene the page lists in one section, and shows them all with no filter', () => {
    const all = allScenes().map(({ id }) => id);
    expect([...shownScenes('')].sort()).toEqual([...all].sort());
    expect(heldSections().flatMap(({ id }) => shownScenes('', id)).sort()).toEqual([...all].sort());
  });

  it('picks only scenes the page lists, each once', () => {
    const picked = pickedItems().map(item => 'scene' in item && item.scene);
    expect(picked.length).toBeGreaterThan(0);
    expect(new Set(picked).size).toBe(picked.length);
    expect(shownScenes('')).toEqual(expect.arrayContaining(picked));
  });

  it('lists the scenes not opened yet first, and keeps the order while the app is open', () => {
    const before = shownScenes('');
    const [newest, second] = before;
    noteSceneOpened(newest);
    noteSceneOpened(newest);
    noteSceneOpened('no such scene');
    expect(openedScenes.get()).toEqual([newest]);
    expect(shownScenes('')).toEqual(before);
    const next = unopenedFirst(openedScenes.get());
    expect(next[0]).toBe(second);
    expect(next.at(-1)).toBe(newest);
  });

  it('can find every scene the page lists, so a new scene is not left out of the search', () => {
    expect(shownScenes('مشاهد').sort()).toEqual(allScenes().map(({ id }) => id).sort());
  });

  it('finds every scene of the Quran by the word «سورة», and an ayah in either digits', () => {
    expect(shownScenes('سورة').sort()).toEqual(shownScenes('', 'quran').sort());
    expect(shownScenes('سورة القلم')).toEqual(shownScenes('القلم ١٧'));
    expect(shownScenes('النور 40')).toEqual([DARK_SEA_KEY]);
  });

  it('finds every scene by the first words of each ayah it shows', () => {
    for (const { id, links } of allScenes().filter(scene => shownScenes('', 'quran').includes(scene.id)))
      for (const { ayah } of links.filter(link => 'ayah' in link))
        expect(shownScenes(ayahOf(ayah)!.words.slice(0, 4).map(plainSpelling).join(' ')), ayah).toContain(id);
    for (const typed of ['علمه البيان', 'فبأي آلاء ربكما', 'القرآن', 'القرءان', 'ٱلۡقُرۡءَانَ']) expect(shownScenes(typed), typed).toContain(RAHMAN_KEY);
    expect(shownScenes('وآية لهم الليل')).toHaveLength(1);
  });

  it('finds every scene told from a book by its title, by the name and story on its card and by the words it shows, under its own section', () => {
    for (const scene of BOOK_SCENES) {
      const { name, story } = sceneCover(scene.id)!;
      for (const typed of [scene.title, name, ...(story ? [story] : []), shownText(scene, drawnText).split(' ', 6).join(' ')]) expect(shownScenes(typed, 'hadith'), typed).toContain(scene.id);
    }
  });

  it('tells every prophet\'s story once among the scenes, and alone in order under its own section', () => {
    const stories = shownProphets.filter(isTold).map(({ slug }) => ({ prophet: slug }));
    const all = shownItems('');
    expect(all.filter(item => 'prophet' in item)).toEqual(stories);
    expect(all.flatMap(item => ('scene' in item ? [item.scene] : []))).toEqual(shownScenes(''));
    expect(shownItems('', 'prophets')).toEqual(stories);
    expect(shownItems('', 'hadith')).toEqual(shownScenes('', 'hadith').map(scene => ({ scene })));
    expect(shownItems('يونس عليه السلام', 'prophets')).toContainEqual({ prophet: 'yunus' });
  });

  it('shows the children\'s games last among all, alone under «للأطفال», and finds each by its name', () => {
    const games = GAMES.map(({ id }) => ({ game: id }));
    expect(shownItems('', 'kids')).toEqual(games);
    expect(shownItems('').slice(-games.length)).toEqual(games);
    for (const { id, name } of GAMES) expect(shownItems(name)).toContainEqual({ game: id });
  });

  it('leaves the children\'s games out of store builds', () => {
    const everywhere = heldSections().map(({ id }) => id);
    build.store = true;
    expect(heldSections().map(({ id }) => id)).toEqual(everywhere.filter(id => id !== 'kids'));
    for (const typed of ['', ...GAMES.map(({ name }) => name)]) expect(shownItems(typed).filter(item => 'game' in item), typed).toEqual([]);
    build.store = false;
  });

  it('names in the games only things that the ayah shown with them mentions', () => {
    const named = [...THINGS, ...LETTERS.map(({ word, ayah }) => ({ name: word, ayah }))];
    for (const { name, ayah } of named) expect(ayahOf(ayah)!.words.map(normalizeWord).some(word => word.endsWith(normalizeWord(name))), name).toBe(true);
  });
});
