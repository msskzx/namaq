import { describe, expect, it } from 'vitest';
import { joinParts, readPages, tellStory, type Books, type StoryFile } from './prophetStories';

const PAGE = 'فَلَمَّا بَعَثَهُ اللَّهُ دَعَاهُمْ إِلَى التَّوْحِيدِ ﵇، قَالَ: قَالَ رَبِّ إِنِّي دَعَوْتُ قَوْمِي لَيْلًا وَنَهَارًا';
const bidaya = readPages([{ vol: '1', page: 10, text: 'أول الصفحة' }, { vol: '1', page: 10, text: PAGE }, { vol: '1', page: 20, text: 'غير ذلك' }]);
const books: Books = { bidaya, bukhari: (_, page) => (page === 7 ? '٣٣٣٩ - حَدَّثَنَا' : ''), ayah: key => (key === '71:5' ? ['قَالَ', 'رَبِّ', 'إِنِّي', 'دَعَوۡتُ', 'قَوۡمِي', 'لَيۡلٗا', 'وَنَهَارٗا'] : undefined) };
const span = { vol: 1, page: 10, first: 'دعاهم إلى', last: 'التوحيد' };
const scene: StoryFile['scenes'][number] = { ayah: { surah: 71, from: 5 }, title: [0, 5], explain: [span], others: [], picture: { words: 'ليلا ونهارا', draws: 'half night, half day' } };
const story = (change: Partial<typeof scene> = {}, file: Partial<StoryFile> = {}): StoryFile => ({ style: '', scenes: [{ ...scene, ...change }], places: [], hadith: [{ number: 3339, page: 7 }], ...file });

describe("a prophet's story is cut from the book, never written", () => {
  it('takes the words between the two anchors, with the honorific after them, from a page served in two pieces', () => {
    expect(tellStory(story(), books).scenes[0].explain).toEqual([[1, 10, 'دَعَاهُمْ إِلَى التَّوْحِيدِ عليه السلام']]);
    expect(tellStory(story({ explain: [{ ...span, print: [['إِلَى التَّوْحِيدِ'.replace('\u064E\u0651', '\u0651\u064E'), 'لِلتَّوْحِيدِ']] }] }), books).scenes[0].explain[0][2]).toBe('دَعَاهُمْ لِلتَّوْحِيدِ عليه السلام');
  });

  it('joins the parts of one story, each under the headings the book prints', () => {
    const part = story({}, { headings: [{ ...span, scenes: [1] }] });
    const words = [1, 10, 'دَعَاهُمْ إِلَى التَّوْحِيدِ عليه السلام'];
    const told = tellStory(joinParts({ musa: part, 'musa-2': part }).musa, books);
    expect(told.headings).toEqual([{ words, from: 0 }, { words, from: 1 }]);
    expect(told.hadith).toEqual([3339]);
  });

  it('refuses words, ayat, corrections, pictures and hadith that the books do not hold', () => {
    const refused: [StoryFile, RegExp][] = [
      [story({ explain: [{ ...span, first: 'أمرهم' }] }), /opens 0 spans/],
      [story({ explain: [{ ...span, last: 'الصبر' }] }), /does not close/],
      [story({ explain: [{ ...span, print: [['الصَّبْرِ', 'الصَّوْمِ']] }] }), /not once in the span/],
      [story({ at: { vol: 1, page: 20 } }), /not quoted near/],
      [story({ picture: { words: 'السفينة', draws: '' } }), /are not in the scene/],
      [story({}, { headings: [{ ...span, scenes: [2] }] }), /do not hold every scene/],
      [story({}, { hadith: [{ number: 339, page: 7 }] }), /hadith 339 is not on/],
    ];
    for (const [file, reason] of refused) expect(() => tellStory(file, books)).toThrow(reason);
  });
});
