import { describe, expect, it } from 'vitest';
import { CHOICE_KINDS } from './kinds';
import { seededRandom } from './feedQuiz';
import { branchQuestions } from './branchQuestions';
import { quizTrees } from './treeScope';
import { ayahPlace, citeSource, editionsOf, mergeSources, mushafSource, MUSHAF_BOOK, notesOf, referenceGroups, sourceEntries, uniqueSources, withNote, type QuizSource } from './sources';
import { caliphSources, umarSources } from '../scenes/caliphSources';
import { CALIPHS } from '../scenes/caliphs';
import { BOOK_SCENES, bookSource, SURAH_SCENES } from '../scenes/drawn';
import { quotedSources } from '../scenes/drawn/surah';
import { bookMeaningSources } from '../scenes/drawn/words';
import corpus from '../quran/quranText/corpus';
import type { BranchAyah } from '../quran/branches';
import { SOURCES } from '../sources';

const ALL = { range: null, filters: {} };
const findable = (source: QuizSource) => !!source.book.trim() && !!source.at?.trim();

describe('every quiz question cites where its answer comes from', () => {
  for (const kind of CHOICE_KINDS) {
    it(kind.name, () => {
      const unsourced = kind.questions(ALL, 'medium', seededRandom(5)).filter(question => !question.sources.length || !question.sources.every(findable));
      expect(unsourced.map(question => question.key)).toEqual([]);
    });
  }

  it('cites, for every tree, the mushaf at each of its ayat and the mutashabih book that sets them side by side', () => {
    const trees = branchQuestions(corpus.ayat as BranchAyah[], null, quizTrees());
    expect(trees.length).toBeGreaterThan(0);
    for (const tree of trees) {
      const [mushaf, ...books] = tree.sources;
      expect(mushaf.book).toBe(MUSHAF_BOOK);
      for (const branch of tree.branches) for (const ayah of branch.ayat) expect(mushaf.at).toContain(ayahPlace(ayah.key));
      expect(books.length, tree.key).toBeGreaterThan(0);
      expect(books.every(findable), tree.key).toBe(true);
    }
  });
});

describe('how a reference is written', () => {
  it('names the mushaf by its ayat on a card\'s line, and a book by its name and author (owner, 2026-11-20)', () => {
    const groups = referenceGroups([{ book: 'تيسير الكريم الرحمن', author: 'السعدي', at: 'ص ٩٣٧' }, mushafSource('112:3', 604)]);
    expect(groups.map(group => group.title)).toEqual([`سورة ${ayahPlace('112:3')}`, 'تيسير الكريم الرحمن للسعدي']);
    expect(groups[0].lines.map(line => line.text)).toEqual([MUSHAF_BOOK, `${ayahPlace('112:3')}، ص ٦٠٤`]);
  });

  it('leaves out an author his book already names, and the surah is said only for a place in one (owner, 2026-12-24)', () => {
    const titles = (sources: QuizSource[]) => referenceGroups(sources).map(group => group.title);
    expect(titles([{ book: 'صحيح البخاري', author: 'البخاري' }, { book: 'سنن الترمذي', author: 'الترمذي' }, { book: 'الأربعون النووية', author: 'النووي' }]))
      .toEqual(['صحيح البخاري', 'سنن الترمذي', 'الأربعون النووية']);
    expect(titles([{ book: 'الأذكار، تحقيق مستو', author: 'النووي' }, { book: 'زاد المعاد', author: 'ابن القيم' }, { book: 'المصاحف', author: 'أبو داود' }]))
      .toEqual(['الأذكار للنووي، تحقيق مستو', 'زاد المعاد لابن القيم', 'المصاحف لأبي داود']);
    expect(titles([{ book: MUSHAF_BOOK, at: 'ترتيب السور' }])).toEqual(['القرآن الكريم، ترتيب السور']);
  });

  it('offers the line one whole mushaf place at a time, so a short line drops whole places, never part of one (owner, 2026-12-04)', () => {
    const at = (key: string) => ({ book: MUSHAF_BOOK, at: `${ayahPlace(key)}، الجزء ١، الصفحة ١` });
    const [one] = referenceGroups([at('1:1')]);
    expect(one.fit).toBeUndefined();
    const [two] = referenceGroups([at('1:1'), at('112:3')]);
    expect(two.fit).toEqual([`سورة ${ayahPlace('1:1')}، الجزء ١، الصفحة ١`, `${ayahPlace('112:3')}، الجزء ١، الصفحة ١`]);
    expect(two.fit!.join('، ')).toBe(two.title);
  });

  it('names who says the words before them (owner, 2026-11-20)', () => {
    const [group] = referenceGroups([{ book: 'سير أعلام النبلاء', at: '١/٤١', quote: 'إن لكل نبي حواريًا', by: 'قال النبي ﷺ:', edition: 'مؤسسة الرسالة' }]);
    expect(group.lines.map(line => line.text)).toEqual(['قال النبي ﷺ:', '«إن لكل نبي حواريًا»، ١/٤١', 'مؤسسة الرسالة']);
  });

  it('gives a book cited without its printing the one edition shared/sources.ts lists for it, found by name or by link, and none to a data set (owner, 2026-12-07: share with the full reference)', () => {
    const siyar = SOURCES.find(source => source.id === 'siyar')!;
    expect(referenceGroups([citeSource({ text: '', cite: 'سير أعلام النبلاء، السيرة ١، ص ٢٩٧' })])[0].editions).toEqual([siyar.edition]);
    const listed = SOURCES.filter(source => source.group === 'books' && source.link.url.startsWith('https://shamela.ws/book/'));
    expect(listed.length).toBeGreaterThan(0);
    for (const source of listed)
      expect(referenceGroups([{ book: 'اسم مختصر', at: 'ص ١', url: `${source.link.url}/1` }])[0].editions).toEqual(source.edition ? [source.edition] : []);
    const twice = [...new Set(SOURCES.map(source => source.title.ar))].filter(title => SOURCES.filter(source => source.title.ar === title).length > 1);
    expect(twice.length).toBeGreaterThan(0);
    for (const title of twice) expect(referenceGroups([{ book: title, at: 'ص ١' }])[0].editions).toEqual([]);
    const tibyan = SOURCES.find(source => source.id === 'tibyan-ayman')!;
    expect(editionsOf([{ url: tibyan.link.url.replace('index.html', 's7.html#p73') }, { url: tibyan.link.url }])).toEqual([tibyan.edition]);
    const data = SOURCES.filter(source => source.group !== 'books' && source.edition);
    expect(data.length).toBeGreaterThan(0);
    for (const source of data) expect(referenceGroups([{ book: source.title.ar, at: '١' }])[0].editions).toEqual([]);
  });

  it('writes out where in each book and its printing, each once, for a share picture that cannot be opened', () => {
    const [group] = sourceEntries([
      { book: 'صحيح البخاري', author: 'البخاري', at: 'كتاب الإيمان، رقم ٥٠', edition: 'الطبعة السلطانية' },
      { book: 'صحيح البخاري', author: 'البخاري', at: 'كتاب الإيمان، رقم ٥٠', quote: 'ما الإيمان', edition: 'الطبعة السلطانية' },
    ]);
    expect(group.places).toEqual(['كتاب الإيمان، رقم ٥٠']);
    expect(group.editions).toEqual(['الطبعة السلطانية']);
    const [mushaf] = sourceEntries([mushafSource('112:3', 604)]);
    expect(mushaf.places).toEqual([MUSHAF_BOOK, 'ص ٦٠٤']);
  });

  it('says what a bare number is: a page, or a hadith in the collections cited by hadith', () => {
    const place = (book: string, at: string) => referenceGroups([{ book, at }])[0].places[0];
    expect(place('سيرة الخلفاء الراشدين', '٧')).toBe('ص ٧');
    expect(place('صحيح مسلم', '٢٣٨١')).toBe('رقم ٢٣٨١');
    expect(place('سنن الترمذي', '٢٦٧٦، ٣٧٤٨')).toBe('رقم ٢٦٧٦، ٣٧٤٨');
    expect(place('الإتقان', '٣/٣٦١')).toBe('٣/٣٦١');
  });

  it('never calls a hadith number a page in the sources of a scene', () => {
    const sources = [...umarSources(), ...CALIPHS.flatMap(caliphSources), ...SURAH_SCENES.flatMap(scene => scene.pages.flatMap(quotedSources)), ...BOOK_SCENES.flatMap(scene => [bookSource(scene), ...bookMeaningSources(scene)])];
    const cited = referenceGroups(sources).filter(({ title }) => /^(صحيح|سنن|مسند|موطأ|مصنف) /.test(title));
    expect(cited.map(({ title }) => title)).toEqual(expect.arrayContaining(['صحيح البخاري', 'سنن الترمذي']));
    for (const { title, places } of cited) expect(places.filter(place => /^ص /.test(place)), title).toEqual([]);
  });

  it('reads the book apart from the place in a sira reference, so the collapsed line shows the book alone', () => {
    expect(citeSource({ text: 'خرج رسول الله', cite: 'سير أعلام النبلاء، السيرة ١، ص ٢٩٧', url: 'https://shamela.ws/book/10906/1' }))
      .toEqual({ book: 'سير أعلام النبلاء', at: 'السيرة ١، ص ٢٩٧', quote: 'خرج رسول الله', url: 'https://shamela.ws/book/10906/1' });
  });
});

describe('a note on a list of books', () => {
  const books = sourceEntries([{ book: 'سير أعلام النبلاء', author: 'الذهبي', at: '١/١' }, { book: 'السيرة النبوية', author: 'الذهبي', at: '١/٢٩' }]);
  const note = 'الأسماء كما في نسب كل علم';

  it('belongs to the list, not to any book\'s citation', () => {
    const noted = withNote(books, note);
    expect(noted.flatMap(entry => entry.quotes)).toEqual(books.flatMap(entry => entry.quotes));
    expect(notesOf(noted)).toEqual([note]);
  });

  it('is said once when lists that carry it are merged', () => {
    expect(notesOf(mergeSources([...withNote(books, note), ...withNote(books, note)]))).toEqual([note]);
  });
});

it('shows the chain above the words on a biography map without changing the quotation', () => {
  const isnad = 'عن أبي الدرداء';
  const text = 'فَنَزَلَ بِدَارَيَّا فِي خَوْلاَنَ';
  const source = citeSource({ text, isnad, cite: 'سير أعلام النبلاء، ج ١، ص ٣٥٨', url: 'https://shamela.ws/book/10906/1' });
  expect(sourceEntries([source])[0].quotes.slice(0, 2)).toMatchObject([{ text: isnad }, { text }]);
});

it('distinguishes judgments of matching words on the same page by their transmission chains', () => {
  const cite = 'السير، ٤/٣٥٨';
  const chains = ['عن عروة', 'عن الزهري'];
  const sources = chains.map(isnad => citeSource({
    cite, text: 'صحيح', judgment: { scope: 'report', support: [{ cite, text: 'الخبر', isnad }] },
  }));
  const quotes = sourceEntries(uniqueSources(sources))[0].quotes;
  for (const chain of chains) expect(quotes.some(q => q.text.includes(chain))).toBe(true);
});
