import { describe, expect, it } from 'vitest';
import type { CardAyah, PairCard } from './compareCards';
import { COMPARE_CARD, markColour, oneText, runsLabel, sideTitle, sideView, writtenLinks } from './compareCardLook';
import { compareVideoInput, markColours, videoCard } from '../video/compareVideo';
import { readPlan } from './readPlan';

const ayah = (number: number, words = ['قال', 'رب']): CardAyah => ({ number, words, marks: { 0: { kind: 'exact', link: 'a' } } });
const names = { side: (name: { surah: number; numbers: number[]; listed?: boolean }) => sideTitle(name, n => `س${n}`), silent: (surah: number) => `لا تذكر ${surah}` };

describe('the compare card shared by the app and its video', () => {
  it('splits a side into stretches named on dotted rules', () => {
    const card: PairCard = { id: 'c', sides: [{ surah: 2, ayah: 1, ayat: [ayah(1), ayah(2), ayah(5)] }, { surah: 7, ayah: 1, ayat: [ayah(1)] }] };
    expect(sideView(card, 0).pieces.map(piece => piece.kind)).toEqual(['range', 'ayat', 'gap', 'ayat']);
    expect(sideTitle(sideView(card, 0).name, n => `س${n}`)).toBe('س2 ١–٢ · ٥');
  });

  it('lists every partner of a one-to-many side, the picked one marked and the others plain', () => {
    const card: PairCard = { id: 'm', sides: [{ surah: 3, ayah: 15, ayat: [ayah(15)] }, { surah: 48, ayah: 5, ayat: [ayah(5)] }],
      many: { side: 0, options: [{ id: 'x', ayah: ayah(15, ['قل']), shared: ayah(5) }, { id: 'y', ayah: ayah(198, ['لكن']), shared: ayah(5) }] } };
    const view = sideView(card, 0, 1);
    expect(view.pieces.filter(piece => piece.kind === 'ayat')).toMatchObject([{ plain: true, picked: false }, { picked: true }]);
    expect(sideTitle(view.name, n => `س${n}`)).toBe('س3 ١٥ · ١٩٨');
    const video = videoCard(card, readPlan(card), 1, names);
    expect(video.options).toHaveLength(2);
    expect(video.options[1][0].pieces.map(piece => piece.kind)).toEqual(['ayat', 'dash', 'ayat']);
  });

  it('opens a story part on its rule and names a part a surah does not tell', () => {
    const card: PairCard = { id: 's', sides: [{ surah: 2, ayah: 1, ayat: [ayah(1)], rows: [[1], []] }, { surah: 7, ayah: 3, ayat: [ayah(3)], rows: [[3], [9]] }] };
    expect(sideView(card, 0).pieces.map(piece => piece.kind)).toEqual(['part', 'ayat', 'part', 'silent']);
    expect(sideView(card, 0, 0, [0]).pieces.map(piece => piece.kind)).toEqual(['part', 'part', 'silent']);
    expect(videoCard(card, readPlan(card), 1, names).options[0][0].pieces.at(-1)).toEqual({ kind: 'silent', note: 'لا تذكر 2' });
  });

  it("gives the video the app's measures and mark colours, and ends every video on the emblem", () => {
    const colours = { marks: { exact: '#783d49', written: '#806239', root: '#665177' }, muted: '#62645e' };
    expect(markColours(colours)).toEqual({ exact: '#783d49', written: '#806239', root: '#665177', related: markColour('related', colours) });
    const card: PairCard = { id: 'p', sides: [{ surah: 2, ayah: 1, ayat: [ayah(1)] }, { surah: 7, ayah: 1, ayat: [ayah(1)] }] };
    const look = { paper: '', card: '', deep: '', ink: '', muted: '', rule: '', accent: '', green: '', highlight: '', onHighlight: '', marks: markColours(colours), font: '', ui: '', logo: '' };
    const input = compareVideoInput({ title: 't', cards: [videoCard(card, readPlan(card), 1, names)], look });
    expect(input.measures).toBe(COMPARE_CARD);
    expect(input.timeline.map(segment => segment.kind)).toEqual(['card', 'end']);
    expect(runsLabel([3, 4, 5, 9])).toBe('٣–٥ · ٩');
  });
});

describe('a pair whose two sides say the same words', () => {
  const refrain = ['فبأي', 'آلاء', 'ربكما', 'تكذبان'];
  it('names every place of a refrain once, in one surah title', () => {
    const card: PairCard = { id: 'r', sides: [{ surah: 55, ayah: 13, ayat: [ayah(13, refrain)] }, { surah: 55, ayah: 16, ayat: [ayah(16, refrain)] }],
      many: { side: 1, options: [16, 18, 21].map(n => ({ id: `o${n}`, ayah: ayah(n, refrain), shared: ayah(13, refrain) })) } };
    expect(oneText(card)?.map(name => sideTitle(name, n => `س${n}`))).toEqual(['س55 ١٣ · ١٦ · ١٨ · ٢١']);
  });

  it('keeps both surahs named when the same words stand in two surahs', () => {
    const card: PairCard = { id: 'p', sides: [{ surah: 56, ayah: 74, ayat: [ayah(74, ['فسبح', 'باسم'])] }, { surah: 69, ayah: 52, ayat: [ayah(52, ['فسبح', 'باسم'])] }] };
    expect(oneText(card)).toEqual([{ surah: 56, numbers: [74] }, { surah: 69, numbers: [52] }]);
  });

  it('keeps two sides when only a mark differs, so each place keeps its own mushaf text', () => {
    const card: PairCard = { id: 't', sides: [{ surah: 3, ayah: 89, ayat: [ayah(89, ['غفور', 'رَّحِيمٌ'])] }, { surah: 24, ayah: 5, ayat: [ayah(5, ['غفور', 'رَّحِيمٞ'])] }] };
    expect(oneText(card)).toBeNull();
  });

  it('leaves a pair that differs by one word as two sides', () => {
    const card: PairCard = { id: 'd', sides: [{ surah: 2, ayah: 1, ayat: [ayah(1, ['قال', 'رب'])] }, { surah: 7, ayah: 1, ayat: [ayah(1, ['قال', 'ربي'])] }] };
    expect(oneText(card)).toBeNull();
  });
});

describe('the end frame', () => {
  it("draws the emblem with the app's name and slogan, in every video's recorder", async () => {
    const { OUTRO } = await import('../video/recorder');
    const { compareRecorderPage } = await import('../video/compareVideo');
    const { WORDMARK, SLOGAN } = await import('../brand');
    expect(OUTRO).toContain(JSON.stringify(WORDMARK));
    expect(OUTRO).toContain(JSON.stringify(SLOGAN));
    const card: PairCard = { id: 'p', sides: [{ surah: 2, ayah: 1, ayat: [ayah(1)] }, { surah: 7, ayah: 1, ayat: [ayah(1)] }] };
    const look = { paper: '', card: '', deep: '', ink: '', muted: '', rule: '', accent: '', green: '', highlight: '', onHighlight: '', marks: markColours({ marks: { exact: '#000000', written: '#000000', root: '#000000' }, muted: '#000000' }), font: '', ui: '', logo: '' };
    expect(compareRecorderPage(compareVideoInput({ title: 't', cards: [videoCard(card, readPlan(card), 1, names)], look }))).toContain('function outro(');
  });
});

describe('written differently', () => {
  it('colours a pair the sides write differently in the written colour, under every colour setting', () => {
    const side = (word: string) => ({ ayat: [{ number: 1, words: [word, 'ٱللَّهِ'], marks: { 0: { kind: 'exact' as const, link: '1' }, 1: { kind: 'exact' as const, link: '2' } } }] });
    expect([...writtenLinks({ sides: [{ surah: 2, ayah: 1, ...side('لَعْنَةُ') }, { surah: 3, ayah: 1, ...side('لَعْنَةَ') }] })]).toEqual(['1']);
    expect([...writtenLinks({ sides: [{ surah: 48, ayah: 4, ...side('حَكِيمٗا') }, { surah: 48, ayah: 7, ...side('حَكِيمًا') }] })]).toEqual([]);
    const many = { side: 1 as const, options: [
      { id: 'a', ayah: side('ٱللَّهِ').ayat[0], shared: side('ٱللَّهِ').ayat[0] },
      { id: 'b', ayah: { number: 2, words: ['مَآ'], marks: { 0: { kind: 'exact' as const, link: '7' } } }, shared: { number: 1, words: ['مَا'], marks: { 0: { kind: 'exact' as const, link: '7' } } } },
    ] };
    const manyCard = { sides: [{ surah: 2, ayah: 1, ayat: [] }, { surah: 3, ayah: 1, ayat: [] }] as PairCard['sides'], many };
    expect(writtenLinks(manyCard, 1).has('7')).toBe(true);
    expect(writtenLinks(manyCard, 0).has('7')).toBe(false);
    const reused = { ...manyCard, many: { ...many, options: [{ ...many.options[1], ayah: { ...many.options[1].ayah, words: ['مَا'] } }, many.options[1]] } };
    expect(writtenLinks(reused, 0).has('7')).toBe(false);
    expect(writtenLinks(reused, 1).has('7')).toBe(true);
    const colours = { marks: { exact: 'E', written: 'W', root: 'R' }, muted: '#000000' };
    expect(markColour('exact', colours, true)).toBe('W');
    expect(markColour('exact', { marks: {}, muted: '#000000' }, true)).toBeUndefined();
  });
});
