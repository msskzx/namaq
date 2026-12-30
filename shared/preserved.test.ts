import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { gharibData, groupData, sadiText } from './quran/quranData';
const gharib = gharibData();
import mufradat from './data/quran/mufradat';
import { wordBook } from './quran/wordBooks';
import { bookText, type Passage } from './bookText';
import { AYAH_NUMBER, gharibMeaning, gharibPassage, mufradatPassage } from './quran/gharib';
import { raghibOpeningPassage } from './quran/wordFace';
import { tafsirRuns } from './quran/tafsirSadi';
import { mukhtarEntry, mukhtarHead, mukhtarOfHeading, mukhtarSentence, mukhtarSize, mukhtarStretch } from './lexicon/mukhtar';
import { TRAIT_HEADINGS } from './tarajimTraits';
import { lexicon } from '../src/lib/knowledge/domains/lexicon';
import { ADHKAR, citedWords, dhikrGradeWords, dhikrPromise, shamelaPage, dhikrReport, dhikrSaying, type Dhikr } from './adhkar';
import { maqayisEntry } from './lexicon/maqayis';
import itqan from './data/quran/itqanBalagha';
import balaghaTerms from './data/quran/balaghaTerms';
import { itqanPassage } from './quran/itqanBalagha';
import { examplesOf, termPassage } from './quran/balaghaTerms';
import answers from './data/quran/mutashabihAnswers';
import quotes from './data/quran/mutashabihQuotes';
import { cardAnswers, citationAt } from './quran/mutashabih/bookAnswer';
import { siyarQuote } from './hadith/reportText';
import { citesOf, heldQuotes, citedPages, flat, holdsWhole, pageId, withoutNoteMarks } from './siyarCites';
import { siyarPage } from '../scripts/books/buildSiyarCites';
import { siyarQuote as displayQuote } from './hadith/siyarQuoteText';
import { mutashabihQuote } from './quran/mutashabih/quoteText';
import { quotePlaces } from './quran/mutashabih/quotePlaces';
import { citationSource } from './quiz/sources';
const mutashabihGroups = groupData();
import kirmaniBook from './data/quran/mutashabihKirmani';
import iskafiBook from './data/quran/mutashabihIskafi';
import zubayrBook from './data/quran/mutashabihZubayr';
import ukbari from './data/quran/irabUkbari';
import { ukbariAt, ukbariPassage } from './quran/irab';
import { sadiPassages, tafsirSadiOf } from './quran/tafsirSadiData';
import { TUHFA_CHAPTERS, tuhfaHalves, tuhfaVerse } from './tajwid/tuhfaText';
import { dhikrSources } from './quiz/adhkar';
import { referenceGroups } from './quiz/sources';
import { CHOICE_KINDS } from './quiz/kinds';
import { seededRandom } from './quiz/feedQuiz';
import { openingOf, passage, piecesOf as bookPieces, type BookPiece } from './bookText';
import { TUHFA_COMPLETE } from './tajwid/questions';
import { BAYQUNIYYA_COMPLETE } from './quiz/bayquniyya';
import { ADHKAR_COMPLETE } from './quiz/adhkar';
import { SAHIH_KITAB } from './quiz/sahih';
import { HADITH_COMPLETE, HADITH_NARRATOR } from './quiz/hadith';
import { adhkarQuotes } from './adhkarCite';
import { paragraphsOf, paragraphWords, runsIn, type BookEntry } from './bookReader';
import { headedEntries, kashshafEntries, mutashabihEntries, READER_BOOKS, ukbariEntries, type ItqanBookData, type MutashabihBookData, type SiyarBookData } from './readerBooks';
import type { UkbariData } from './quran/irab';
import { appHadith } from '../src/lib/model/appHadith';
import { bookDirectory } from '../mobile/src/lib/bookDirectory';
import { allStories, allLife, PLACES, placeTies, unpinned } from './history';
const stories = allStories();
import { BATTLES as moments } from './history';
import { momentWords, openingWords, reportWords, routeWords, sahihQuoteWords, sceneText, unitSharh, unitWords, type SceneText } from './hadith/reportText';
import { allPeople } from './peopleDirectory';
const people = allPeople();
import type { AppPerson, SahihQuote } from './tarajim';
import { drawnReport, type AppStory } from './stories/story';
import type { AppForty, RajabChapter } from './hadith';
import { hadithDirectory } from './hadith/directory';
const forty = hadithDirectory().forty;
import { phoneDb } from '../scripts/graph/openContent';
const rajab = phoneDb.prepare('SELECT record FROM rajab_chapter ORDER BY n').all().map(row => JSON.parse(String(row.record)));
import { compiledWords, fortyOpening, gradeWords, rajabPieces, recordWords } from './hadith/fortyText';
import { rahmanReading } from './hadith/sceneReadings';
import { SCENE_HADITH_BY_ID } from './quran/scenes/rahman';
import { STILL_IMPORT_BOOKS, STILL_QUOTE_STRINGS, STILL_REPORT_READS, STILL_ROUTE_STRINGS, STILL_RUNS, STILL_STRINGS, STILL_TEXT_READS, STILL_UNPLACED_QUOTES } from './preserved.allow';
import { kirmaniOn, rahmanSections, sadiOpening, SADI_OPENING } from './quran/scenes/rahman';
import { kirmaniLines, rahmanHadithParts, rahmanHadithWords, rahmanMarks, sadiOpeningWords } from './quran/scenes/rahmanText';
import { umarIsnad, umarTextWords } from './scenes/umarText';
import { UMAR_TEXTS, type UmarTextKey } from './scenes/umar';
import { buildUmarTexts } from '../scripts/scenes/umarScene';
import type { AppMomentBattle } from './battles/battle';
import { findHadith } from './sahih';
import { sahihVolume } from '../src/lib/knowledge/domains/hadith';
import { ENTRY_NUMBER, kunyaFacts, laqabFacts, namePassages } from './tarajimNames';
import { BALAGHA_DEVICES, kashshafAt, kashshafSentences, type KashshafData } from './quran/kashshaf';

const ROOT = join(__dirname, '..');
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? (entry.name === 'node_modules' || entry.name === 'data' ? [] : files(join(dir, entry.name)))
    : /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : []);
const code = ['mobile/src', 'shared', 'src'].flatMap(dir => files(join(ROOT, dir))).map(path => ({ path: relative(ROOT, path), text: readFileSync(path, 'utf8') }));
const using = (pattern: RegExp) => code.filter(file => file.path !== 'shared/bookText.ts' && pattern.test(file.text)).map(file => file.path).sort();

// see docs/release-plan.md
const READERS = ['shared/adhkar.ts', 'shared/bookReader.ts', 'shared/hadith/bayquniyya.ts', 'shared/lexicon/maqayis.ts', 'shared/lexicon/mukhtar.ts', 'shared/quran/balaghaTerms.ts', 'shared/quran/gharib.ts',
  'shared/hadith/fortyText.ts', 'shared/hadith/reportText.ts', 'shared/quran/irab.ts', 'shared/quran/itqanBalagha.ts', 'shared/quran/kashshaf.ts', 'shared/quran/mutashabih/bookAnswer.ts', 'shared/quran/oathReadings.ts', 'shared/quran/prophets/told.ts', 'shared/quran/scenes/rahmanText.ts', 'shared/scenes/caliphText.ts', 'shared/scenes/drawn/meanings.ts', 'shared/scenes/drawn/surah.ts', 'shared/scenes/drawn/words.ts', 'shared/scenes/umarText.ts', 'shared/quran/tafsirSadiData.ts', 'shared/quran/wordFace.ts', 'shared/tajwid/tuhfaText.ts', 'shared/tarajimNames.ts', 'shared/tarjamaText.ts'];
const DRAWERS = ['mobile/src/ui/Preserved.tsx', 'shared/video/hadithFilm.ts'];
const KEEPERS = ['mobile/src/lib/graph/history.ts', 'mobile/src/lib/party.ts', 'mobile/src/lib/soloStore.ts'];
const HIDERS = ['shared/party/rules.ts'];
const QUOTE_STRING = /^(?!.*\b(?:words|where): ).*(?:[{,]|^)\s*quote: [a-z][\w.?]*(?:\[[^\]]*\])?\s*[,}]/m;
const REPORT_READ = /\b(?:report|moment|quote|record)\.(?:isnad|quote|fullText|statements|frame)\b|\b(?:moment|turn|line)\.text\b/;
const BOOK_DATA = /from '@shared\/data\/(lexicon\/|quran\/(gharib|mufradat|tafsirSadi|kashshaf|irab|irabUkbari|balaghaTerms|itqanBalagha|mutashabihKirmani|mutashabihIskafi|mutashabihZubayr|mutashabihAnswers|mutashabihQuotes|rahmanHadith)|hadith\/)|from '@shared\/tajwid\/tuhfat-al-atfal/;

describe("a book's words reach the screen only through Preserved, as the book has them (owner, 2026-12-04)", () => {
  it('makes a passage only in the named readers, and reads its words out only where it draws them', () => {
    expect(using(/import\s+(?!type\b)[^;]*?from\s*'[./@a-z]*bookText'/)).toEqual([...READERS, ...DRAWERS, ...KEEPERS, ...HIDERS].sort());
    expect(using(/import\s+\{\s*savedBookText\s*\}\s*from\s*'[./@a-z]*bookText'/)).toEqual(KEEPERS);
    expect(using(/\bsavedBookText\b/)).toEqual(KEEPERS);
    expect(using(/\bbookText\(/)).toEqual(DRAWERS);
    expect(using(/\bas\s+(?:unknown\s+as\s+)?(?:BookText|Passage)\b|<(?:BookText|Passage)>/)).toEqual([]);
  });

  it('keeps the screens still drawing a book from a string, and still reading its data file, to a list that only shrinks', () => {
    expect(using(/<BookRuns\b/).filter(path => path.startsWith('mobile/src/'))).toEqual(STILL_STRINGS);
    expect(using(BOOK_DATA).filter(path => path.startsWith('mobile/src/'))).toEqual(STILL_IMPORT_BOOKS);
    for (const [runs, still] of Object.entries(STILL_RUNS)) {
      expect(using(new RegExp(`\\b${runs}\\(`)).filter(path => path.startsWith('mobile/src/') && !DRAWERS.includes(path)), runs).toEqual(still);
    }
    expect(using(/\b(?:quote|quotes\[\d+\]|example|paragraph|answer|passage)\.text\b/).filter(path => path.startsWith('mobile/src/'))).toEqual(STILL_TEXT_READS);
    expect(using(REPORT_READ).filter(path => path.startsWith('mobile/src/'))).toEqual(STILL_REPORT_READS);
    expect(using(QUOTE_STRING).filter(path => path.startsWith('shared/'))).toEqual(STILL_QUOTE_STRINGS);
    expect(using(/\b(?:verse|hit)\.(?:first|second)\b/).filter(path => path.startsWith('mobile/src/'))).toEqual([]);
    expect(using(/\b(?:splitRoute|opening)\(|\broute\.text\b/).filter(path => path.startsWith('mobile/src/'))).toEqual(STILL_ROUTE_STRINGS);
  });

  it("draws on every laqab and kunya card al-Dhahabi's sentences that hold the name, as stored, cut only of the entry's number", () => {
    const laqabs = laqabFacts(people as unknown as AppPerson[]);
    const kunyas = kunyaFacts(people as unknown as AppPerson[]);
    expect(laqabs.length).toBeGreaterThan(0);
    expect(kunyas.length).toBeGreaterThan(0);
    expect(laqabs.some(({ fact }) => fact.sentences?.some(one => ENTRY_NUMBER.test(one)))).toBe(true);
    expect(kunyas.some(({ fact }) => namePassages(fact).length)).toBe(true);
    for (const { person, fact } of [...laqabs, ...kunyas]) {
      const said = namePassages(fact).map(one => bookText(one.text));
      if (laqabs.some(laqab => laqab.fact === fact)) expect(said.length, person.slug).toBeGreaterThan(0);
      for (const one of said) {
        expect(fact.sentences!.some(stored => stored.endsWith(one)) && !ENTRY_NUMBER.test(one), `${person.slug}: «${one}»`).toBe(true);
        expect(one, person.slug).toContain(fact.text);
      }
    }
  });

  it("draws every balagha quote as stored: al-Suyuti's paragraphs whole, al-Qazwini's definition named as cut (lines of his text joined across pages)", () => {
    const quotes = balaghaTerms.terms.flatMap(term => term.quotes.map(quote => ({ name: term.name, stored: quote.text, one: termPassage(quote), cut: quote.book === 'talkhis' || undefined })));
    const examples = balaghaTerms.terms.flatMap(term => examplesOf(itqan, term).map(example => ({ name: term.name, stored: example.text, one: itqanPassage(example), cut: undefined })));
    const paragraphs = itqan.entries.map(([, heading, , , , id, text]) => ({ name: heading, stored: text, one: itqanPassage({ id, text }), cut: undefined }));
    expect(quotes.some(quote => quote.cut)).toBe(true);
    for (const list of [quotes, examples, paragraphs]) expect(list.length).toBeGreaterThan(0);
    for (const { name, stored, one, cut } of [...quotes, ...examples, ...paragraphs]) {
      expect(one.cut, name).toBe(cut);
      expect(bookText(one.text), name).toBe(stored);
      expect(tafsirRuns(bookText(one.text)).map(run => run.text).join(''), name).toBe(stored);
    }
  });

  it("reads al-Nawawi's adhkar on screen only through their passages; the dhikr's words as a string serve only a spoken label", () => {
    const app = code.filter(file => file.path.startsWith('mobile/src/'));
    expect(app.filter(file => /\.content\.(?:text|parts)\b|\.(?:virtue|occasion|instruction|note)Quote\b/.test(file.text)).map(file => file.path)).toEqual([]);
    const labels = app.flatMap(file => file.text.split('\n').filter(line => /\bdhikrLabel\(/.test(line)).map(line => ({ path: file.path, line: line.trim() })));
    expect(labels.length).toBeGreaterThan(0);
    for (const { path, line } of labels) expect(line, path).toMatch(/[lL]abel=\{[^>]*\bdhikrLabel\(/);
  });

  it("gives a verse of Tuhfat al-Atfal as a string only for its spoken label", () => {
    const labels = code.filter(file => file.path.startsWith('mobile/src/')).flatMap(file => file.text.split('\n').filter(line => /\btuhfaLabel\(/.test(line)).map(line => ({ path: file.path, line: line.trim() })));
    expect(labels.length).toBeGreaterThan(0);
    for (const { path, line } of labels) expect(line, path).toMatch(/[lL]abel=\{[^>]*\btuhfaLabel\(/);
  });

  const reportOf = (item: Dhikr) => (item.sahih
    ? findHadith(sahihVolume(item.sahih.book).data, item.sahih.n)!.hadith.routes.find(route => route.shamela === item.sahih!.shamela)!.text
    : bookText(dhikrReport(item).text));

  it("names the cut of a dhikr's saying: each part is one unbroken stretch of its report, word for word, and says when it is cut", () => {
    const sayings = ADHKAR.map(item => ({ item, parts: dhikrSaying(item) })).filter(({ parts }) => parts.length);
    expect(sayings.length).toBeGreaterThan(0);
    for (const { item, parts } of sayings) {
      const report = reportOf(item);
      for (const part of parts) {
        expect(report, `${item.id}: «${bookText(part.text)}»`).toContain(bookText(part.text));
        expect(part.cut === true, item.id).toBe(bookText(part.text) !== report);
      }
      expect(parts.map(part => bookText(part.text)).join(' '), `${item.id}: what the card says`).toBe(item.content.kind === 'text' && item.content.text);
    }
  });

  it("names the cut of a dhikr's promise: one unbroken stretch of its report from where the speech or its clause opens, holding who says it, the saying and the reward, and the Prophet's ﷺ word when another speaks it (al-Kursi)", () => {
    const promised = ADHKAR.filter(item => item.virtueQuote);
    expect(promised.length).toBeGreaterThan(0);
    for (const item of promised) {
      const report = reportOf(item);
      const promise = bookText(dhikrPromise(item)!.text);
      const at = report.indexOf(promise);
      expect(at, `${item.id}: «${promise}»`).toBeGreaterThanOrEqual(0);
      expect(report.slice(0, at), `${item.id}: opens a speech or clause`).toMatch(/(?:[":«]|قَالَ لِي)\s*$/);
      for (const piece of [item.occasionQuote, item.virtueQuote!, ...(item.promiseThrough ? [item.promiseThrough] : []), ...(item.content.kind === 'text' ? item.content.parts ?? [item.content.text] : [])].filter(piece => report.includes(piece)))
        expect(promise, `${item.id}: keeps «${piece}»`).toContain(piece);
      expect(dhikrPromise(item)!.cut, item.id).toBe(promise !== report);
      if (item.promiseThrough) expect(report, `${item.id}: «${item.promiseThrough}»`).toContain(item.promiseThrough);
    }
  });

  it("draws every answer of the mutashabih books as stored, named as a cut of its book's section", () => {
    const shown = Object.keys(answers).flatMap(id => cardAnswers([{ id }], answers, quotes.cited));
    expect(shown.length).toBe(Object.keys(answers).length);
    expect(new Set(shown.map(answer => `${answer.passage.book} ${answer.passage.at}`)).size).toBe(shown.length);
    for (const answer of shown) {
      expect(answer.passage.cut, answer.id).toBe(true);
      expect(bookText(answer.passage.text), answer.id).toBe(answers[answer.id][0]);
      expect(tafsirRuns(bookText(answer.passage.text)).map(run => run.text).join(''), answer.id).toBe(answers[answer.id][0]);
    }
  });

  it("draws a mutashabih book's quote in a source line from the book: each part is the book's own words where they stand, found again from the stored quotes", () => {
    const books = { K: kirmaniBook, I: iskafiBook, G: zubayrBook };
    const cited = new Map((mutashabihGroups as { citations?: { id: string; book: string; locator: string; quote: string; url: string }[] }[]).flatMap(group => group.citations ?? []).map(citation => [citation.id, citation]));
    expect(quotePlaces([...cited.values()], books)).toEqual(quotes);
    expect(Object.keys(quotes.places).length).toBeGreaterThan(0);
    for (const [id, [entry, parts]] of Object.entries(quotes.places)) {
      const text = books[id[0] as 'K' | 'I' | 'G'].entries[entry][1];
      for (const [from, part] of parts) {
        expect(text.slice(from, from + part.length), id).toBe(part);
        expect(tafsirRuns(part).filter(run => !run.quran).some(run => /[﴿﴾]/.test(run.text)), `${id}: a part keeps the Quran it quotes whole`).toBe(false);
      }
      parts.slice(1).forEach(([from], i) => expect(from, id).toBeGreaterThan(parts[i][0] + parts[i][1].length));
      expect(citationSource(cited.get(id)!).cited, id).toBe(id);
      const words = mutashabihQuote(id)!;
      expect(words.map(each => bookText(each.text)), id).toEqual(parts.map(([, part]) => part));
      expect(words.every(each => each.at === citationAt(quotes.cited, id)), id).toBe(true);
    }
    for (const answer of Object.keys(answers).flatMap(id => cardAnswers([{ id }], answers, quotes.cited))) expect(answer.passage.at, answer.id).toBe(citationAt(quotes.cited, answer.id));
    expect(quotes.cited.filter(id => !quotes.places[id])).toEqual(STILL_UNPLACED_QUOTES);
  });

  it("draws a Siyar quote in a source line as al-Dhahabi's words only where its own cited page holds every piece, word for word", () => {
    const cites = citesOf([stories, moments, PLACES, unpinned(), placeTies(), allLife()]);
    const held = heldQuotes(cites, siyarPage);
    let drawn = 0;
    for (const { text, url, cite } of cites) {
      const words = displayQuote(text, url);
      expect(words).toEqual(siyarQuote(text, url, held));
      if (!held[pageId(url)]?.includes(text)) { expect(words, text).toBeUndefined(); continue; }
      drawn++;
      expect(words!.map(each => flat(bookText(each.text))).join(' … '), text).toBe(text.split('…').map(flat).filter(Boolean).join(' … '));
      const { volume, pages } = citedPages(cite);
      const near = flat(withoutNoteMarks([...pages, pages[pages.length - 1] + 1].map(page => siyarPage(volume, page) ?? '').join(' ')));
      for (const each of words!) expect(holdsWhole(near, flat(bookText(each.text))), `${cite}: ${text}`).toBe(true);
    }
    expect(drawn).toBeGreaterThan(0);
    const [id, [text]] = Object.entries(held)[0];
    expect(siyarQuote(text, `https://shamela.ws/book/10906/${Number(id) + 1}`, held)).toBeUndefined();
    expect(siyarQuote('', `https://shamela.ws/book/10906/${id}`, { [id]: [''] })).toBeUndefined();
    expect(holdsWhole('وَكَانَ فِيْمَنْ قَتَلَ', 'كَانَ فِيْمَنْ قَتَلَ')).toBe(false);
    expect(holdsWhole('وَكَانَ فِيْمَنْ قَتَلَ', 'وَكَانَ فِيْمَنْ')).toBe(true);
    expect(holdsWhole('شَهِدَ بَدْراً', 'شَهِدَ بَدْر')).toBe(false);
    expect(citedPages('سير أعلام النبلاء، ج ١، ص ٣٢٥')).toEqual({ volume: 4, pages: [325] });
    expect(citedPages('سير أعلام النبلاء، السيرة ١، ص ٢٩٧، من عناوين المحققين')).toEqual({ volume: 1, pages: [297] });
    expect(citedPages('سير أعلام النبلاء، السيرة ٢، ص ٢٨–٣٠, ٣٢')).toEqual({ volume: 2, pages: [28, 29, 30, 32] });
  });

  it("draws al-Sa'di on every ayah and al-Ukbari on every entry whole: the passages join back to the stored text", () => {
    const rows = sadiText();
    const keys = [...new Set([...rows.flatMap(({ surah, from, to }) => Array.from({ length: to - from + 1 }, (_, i) => `${surah}:${from + i}`)),
      ...ukbari.entries.map(([surah, ayah]) => `${surah}:${ayah}`)])];
    const sadi = keys.flatMap(key => { const stored = tafsirSadiOf(key); return stored ? [{ key, stored: stored.text, parts: sadiPassages(key) }] : []; });
    expect(sadi.length).toBeGreaterThan(0);
    for (const { key, stored, parts } of sadi) {
      expect(parts.map(part => bookText(part.text)).join('\n'), key).toBe(stored);
      for (const part of parts) {
        expect(part.cut, key).toBeUndefined();
        expect(tafsirRuns(bookText(part.text)).map(run => run.text).join(''), key).toBe(bookText(part.text));
      }
    }
    const entries = keys.flatMap(key => ukbariAt(ukbari, key));
    expect(entries.length).toBe(ukbari.entries.length);
    expect(new Set(entries.map(entry => entry.at)).size).toBe(entries.length);
    for (const entry of entries) {
      const one = ukbariPassage(entry);
      expect(one.cut).toBeUndefined();
      expect(bookText(one.text)).toBe(ukbari.entries[entry.at][5]);
      expect(tafsirRuns(bookText(one.text)).map(run => run.text).join('')).toBe(ukbari.entries[entry.at][5]);
    }
  });

  it('draws every entry of Mukhtar al-Sihah whole, with nothing cut', () => {
    expect(mukhtarSize()).toBeGreaterThan(0);
    for (let at = 0; at < mukhtarSize(); at++) {
      const { entry, passage: one } = mukhtarEntry(at);
      expect(one.cut, `mukhtar ${at}`).toBeUndefined();
      expect(entry.raw, `mukhtar ${at}: the host's page mark is not the book's`).not.toMatch(/⦗/);
      expect(bookText(one.text), `mukhtar ${at}`).toBe(entry.raw);
      expect(tafsirRuns(bookText(one.text)).map(run => run.text).join(''), `mukhtar ${at}`).toBe(entry.raw);
    }
  });

  it("names the cut of a Mukhtar stretch in a language quiz's sources: one unbroken stretch of the entry, word for word, and nothing else", () => {
    const lines = CHOICE_KINDS.filter(kind => kind.id.startsWith('LEXICON_')).flatMap(kind => kind.questions({ range: null, filters: {} }, 'medium', seededRandom(5)))
      .flatMap(question => question.sources).filter(source => source.book === 'مختار الصحاح' && source.quote);
    expect(lines.length).toBeGreaterThan(0);
    for (const line of lines) {
      expect(line.words, line.quote).toBeDefined();
      expect(bookText((line.words as Passage).text), line.quote).toBe(line.quote);
      expect(mukhtarEntry((line.words as Passage).at).entry.raw.includes(line.quote!), line.quote).toBe(true);
    }
    expect(() => mukhtarStretch(0, 'ليس في المدخل')).toThrow();
  });

  it("draws every entry of Maqayis al-Lugha whole, with none of the editor's footnotes or their marks", () => {
    const maqayis = lexicon('maqayis');
    expect(maqayis.entries.length).toBeGreaterThan(0);
    maqayis.entries.forEach((entry, at) => {
      const { volume, from, to, raw, page } = entry;
      const one = maqayisEntry({ ordinal: at, volume, from, to, raw, page }).passage;
      expect(one.cut, `maqayis ${at}`).toBeUndefined();
      expect(raw, `maqayis ${at}`).not.toMatch(/\(\^|\(¬|_{5}|<|محققه|بدأت تحقيق|هارون\s*$|الفراغة من كتابة/);
      expect(tafsirRuns(bookText(one.text)).map(run => run.text).join(''), `maqayis ${at}`).toBe(raw);
    });
  });

  it("names the cut of a Mukhtar sentence: one stretch of the entry between al-Razi's full stops, word for word", () => {
    const traits = Object.values(TRAIT_HEADINGS);
    expect(traits.length).toBeGreaterThan(0);
    for (const [heading, holding] of traits) {
      const found = mukhtarOfHeading(heading)!;
      const one = mukhtarSentence(found.at, holding)!;
      const whole = found.entry.raw;
      expect(whole.includes(bookText(one.text)), `${heading}: ${holding}`).toBe(true);
      const at = whole.indexOf(bookText(one.text));
      expect(at === 0 || /\.\s+$/u.test(whole.slice(0, at)), `${heading}: ${holding} starts the entry or follows a full stop`).toBe(true);
      expect(bookText(one.text).endsWith('.') || whole.endsWith(bookText(one.text)), `${heading}: ${holding} ends at a full stop or the entry's end`).toBe(true);
      expect(one.cut === true, heading).toBe(bookText(one.text) !== whole);
    }
  });

  it("names a Mukhtar list row's cut: the row is the entry's own opening, word for word, and says when it is cut", () => {
    for (let at = 0; at < mukhtarSize(); at++) {
      const head = mukhtarHead(at);
      const whole = mukhtarEntry(at).entry.raw;
      expect(whole.startsWith(bookText(head.text)), `mukhtar ${at}`).toBe(true);
      expect(head.cut === true, `mukhtar ${at}`).toBe(bookText(head.text) !== whole);
    }
  });

  it("draws every passage of Ibn Qutaybah and al-Raghib with every word: the runs join back to the stored text, and only the ayah number before an entry is cut", () => {
    const passages = [...gharib.entries.map((_, at) => gharibPassage(gharib, at)), ...mufradat.entries.map((entry, at) => mufradatPassage(Object.assign([...entry] as typeof entry, { at })))];
    expect(passages.length).toBeGreaterThan(0);
    for (const one of passages) expect(tafsirRuns(bookText(one.text)).map(run => run.text).join(''), `${one.book} ${one.at}`).toBe(bookText(one.text));
    gharib.entries.forEach(([, , , stored], at) => {
      const shown = bookText(gharibPassage(gharib, at).text);
      expect(`${stored.match(AYAH_NUMBER)?.[0] ?? ''}${shown}`, `gharib ${at}`).toBe(stored);
      expect(shown, `gharib ${at}`).not.toMatch(/^[\s٠-٩-]/);
    });
    mufradat.entries.forEach((entry, at) => {
      const opening = raghibOpeningPassage(Object.assign([...entry] as typeof entry, { at }));
      if (opening) expect(entry[4].trim().startsWith(bookText(opening.text)), `mufradat ${at}`).toBe(true);
    });
  });

  const readSahih = (book: 'bukhari' | 'muslim') => sahihVolume(book).data;
  const joinsBack = (stored: string, pieces: readonly Passage[], between: RegExp) => {
    let at = 0;
    for (const piece of pieces) {
      while (at < stored.length && between.test(stored[at])) at++;
      const text = bookText(piece.text);
      if (!text || stored.slice(at, at + text.length) !== text) return `«${text}» at ${at}: «${stored.slice(at, at + text.length)}»`;
      at += text.length;
    }
    while (at < stored.length && between.test(stored[at])) at++;
    return at === stored.length ? '' : `left over: «${stored.slice(at)}»`;
  };
  const piecesOf = (scene: SceneText) => [...(scene.isnad ? [scene.isnad] : []),
    ...scene.blocks.flatMap(block => (block.kind === 'turn' && block.lead ? [block.lead, block.text] : [block.text]))];

  const SPEECH_MARKS = /[«»"]/g;
  it("draws a hadith's bubbles with every word of its printed text, in order: they leave out only the speech marks the bubble stands for, and spaces at a cut", () => {
    const told = bookDirectory().units.flatMap(unit => unit.reports.filter(report => report.fullText && report.scenes.length).map(report => ({ unit, report })));
    expect(told.length).toBeGreaterThan(0);
    for (const one of told) {
      const scene = sceneText(one);
      for (const piece of piecesOf(scene)) expect(piece.cut, one.unit.id).toBe(true);
      expect(joinsBack(one.report.fullText!.replace(SPEECH_MARKS, ''), piecesOf(scene), /\s/), one.unit.id).toBe('');
    }
    const every = bookDirectory().units.flatMap(unit => unit.reports.map(report => ({ unit, report })));
    for (const one of every) {
      const { frame, words } = unitWords(one);
      expect(frame && bookText(frame.text), one.unit.id).toBe(one.report.frame);
      expect(words.map(piece => bookText(piece.text)), one.unit.id).toEqual(one.report.fullText ? [one.report.fullText] : one.report.statements);
      expect(words.every(piece => piece.cut === (words.length > 1 || undefined)), one.unit.id).toBe(true);
    }
  });

  it("draws a sira story's report whole, as bubbles or as text: its isnad and moments, word for word, cut only at spaces", () => {
    const reports = (stories as unknown as AppStory[]).flatMap(story => story.reports.map(report => ({ story: story.slug, report })));
    const drawn = reports.filter(({ report }) => drawnReport(report));
    expect(drawn.length).toBeGreaterThan(0);
    for (const { story, report } of reports) {
      const { isnad, words } = reportWords(report);
      expect(isnad && bookText(isnad.text), story).toBe(report.isnad);
      expect(words.map(piece => bookText(piece.text)), story).toEqual(report.moments.map(moment => moment.text));
    }
    for (const { story, report } of drawn) {
      const scene = sceneText(report);
      expect(joinsBack([report.isnad ?? '', ...report.moments.map(moment => moment.text)].join(' '), piecesOf(scene), /\s/), story).toBe('');
    }
  });

  it("puts no narrator's doubt or explanation in a speaker's bubble: that saying is drawn as text (owner, 2026-12-26)", () => {
    const NARRATOR = /(?<![ء-ي])(أو (قال|قالت|كما قال)(?![ء-ي])|ثم قال:|الشاك|[يت]عني|وذكر من)|[(-]\s*يريد/;
    const told = [
      ...bookDirectory().units.flatMap(unit => unit.reports.map(report => ({ name: unit.id, scene: sceneText({ unit, report }) }))),
      ...(stories as unknown as AppStory[]).flatMap(story => story.reports.filter(drawnReport).map(report => ({ name: story.slug, scene: sceneText(report) }))),
    ];
    const said = told.flatMap(({ name, scene }) => scene.blocks.filter(block => block.kind === 'turn').map(block => `${name}: ${bookText(block.text.text).replace(/[\u064b-\u0652\u0670]/g, '')}`));
    expect(said.length).toBeGreaterThan(0);
    expect(said.filter(text => NARRATOR.test(text))).toEqual([]);
    const cutInTwo = told.flatMap(({ name, scene: { lines } }) => lines.flatMap((line, i) => {
      const before = lines[i - 1];
      return line.kind === 'turn' && !line.lead && before?.kind === 'narration' && !before.text.trim().endsWith(':') ? [`${name}: ${line.text}`] : [];
    }));
    expect(cutInTwo).toEqual([]);
  });

  it("draws a battle's moment from al-Dhahabi as he wrote it: the Prophet's ﷺ saying set apart drops only its quote marks, the marks after them drawn after it as printed", () => {
    const told = (moments as unknown as AppMomentBattle[]).flatMap(battle => battle.moments);
    expect(told.length).toBeGreaterThan(0);
    for (const moment of told) {
      const words = momentWords(moment);
      expect(words.isnad && bookText(words.isnad.text), moment.title).toBe(moment.isnad);
      const pieces = 'whole' in words ? [words.whole] : [words.lead, words.saying, ...(words.mark ? [words.mark] : []), ...(words.rest ? [words.rest] : [])];
      expect(joinsBack(moment.quote, pieces, /[\s"]/), moment.title).toBe('');
    }
  });

  it("draws every route of the two Sahihs whole: its isnad and its words join back to the printed route, and a hadith's opening is its first route's words with only the spaces around them left out", () => {
    for (const book of ['bukhari', 'muslim'] as const) {
      const routes = readSahih(book).kitabs.flatMap(kitab => kitab.hadith.flatMap(hadith => hadith.routes.map(route => ({ n: hadith.n, route }))));
      expect(routes.length, book).toBeGreaterThan(0);
      for (const { n, route } of routes) {
        const { chain, words } = routeWords(book, n, route);
        expect(bookText(chain.text) + bookText(words.text), `${book} ${n}`).toBe(route.text);
      }
      for (const hadith of readSahih(book).kitabs.flatMap(kitab => kitab.hadith)) {
        const words = bookText(openingWords(book, hadith).text);
        const route = hadith.routes[0].text;
        const at = route.indexOf(words, hadith.routes[0].isnadEnd ?? 0);
        expect(at, `${book} ${hadith.n}`).toBeGreaterThanOrEqual(0);
        expect(route.slice(hadith.routes[0].isnadEnd ?? 0, at).trim() + route.slice(at + words.length).trim(), `${book} ${hadith.n}`).toBe('');
      }
    }
  });

  it("draws a hadith page's sharh whole: the printed pages, the sharh's notes and what each unit quotes of another", () => {
    const all = appHadith().units;
    const bookOf = (id: string) => all.find(unit => unit.id === id)?.book;
    let parts = 0;
    for (const unit of all) {
      const sharh = unitSharh(unit, bookOf);
      (unit.reader ?? []).forEach((page, at) => {
        expect(sharh.reader[at].parts.map(part => bookText(part.words.text)).join(''), `${unit.id} ${page.label}`).toBe(page.parts.map(part => part.text).join(''));
        parts += page.parts.length;
      });
      unit.notes.forEach((note, at) => {
        expect(bookText(sharh.notes[at].words.text), unit.id).toBe(note.text);
        if (note.narrator) expect(note.text, unit.id).toContain(bookText(sharh.notes[at].narrator!.text));
      });
      unit.explains.forEach((item, at) => expect(bookText(sharh.explains[at].basis.text), unit.id).toBe(item.basis));
      unit.sameEvent.forEach((item, at) => expect(bookText(sharh.sameEvent[at].basis.text), unit.id).toBe(item.basis));
      unit.explainedBy.forEach((item, at) => expect(sharh.explainedBy[at].texts.map(text => bookText(text.text)), unit.id).toEqual(item.texts));
    }
    expect(parts).toBeGreaterThan(0);
  });

  it("draws every text of the Umar scene word by word, each word the book's, joined back to the book's own slice", () => {
    const built = buildUmarTexts();
    const keys = Object.keys(UMAR_TEXTS) as UmarTextKey[];
    expect(keys.length).toBeGreaterThan(0);
    for (const key of keys) {
      const words = umarTextWords(key);
      expect(words.map(word => bookText(word.words.text)).join(' '), key).toBe(built[key].text);
      expect(words.filter(word => word.umar), key).toHaveLength('umar' in UMAR_TEXTS[key] ? 1 : 0);
      const isnad = umarIsnad(key);
      expect(isnad && bookText(isnad.text), `${key}: the whole printed isnad, as the book has it`).toBe((built[key] as { isnad?: string }).isnad);
      if (UMAR_TEXTS[key].book !== 'siyar') expect(isnad, key).toBeDefined();
    }
  });

  it("draws the Rahman scene's hadith, al-Sa'di and al-Kirmani whole, its names marked without moving a letter", () => {
    const pieces: Passage[] = [];
    const built = Object.keys(SCENE_HADITH_BY_ID).map(id => [id, rahmanReading(id)] as const);
    expect(built.length).toBeGreaterThan(0);
    for (const [id, one] of built) {
      const parts = Array.from({ length: rahmanHadithParts(id) }, (_, part) => rahmanHadithWords(id, part));
      expect(parts[0].isnad ? bookText(parts[0].isnad.text) : '', id).toBe(one.isnad);
      expect(parts.slice(1).every(part => !part.isnad), id).toBe(true);
      expect(parts.map(part => bookText(part.words.text)).join(' '), id).toBe(one.text);
      pieces.push(...parts.map(part => part.words));
    }
    const sadi = tafsirSadiOf(SADI_OPENING.key)!;
    const opening = sadiOpeningWords()!;
    expect(bookText(opening.words.text)).toBe(sadiOpening(sadi.text));
    expect(sadi.text).toContain(bookText(opening.words.text));
    pieces.push(opening.words);
    const kirmani = rahmanSections([]).flatMap(section => section.blocks).flatMap(block => (block.kind === 'kirmani' ? [block.key] : []));
    expect(kirmani.length).toBeGreaterThan(0);
    for (const key of kirmani) {
      const lines = kirmaniLines(key);
      expect(lines.map(line => bookText(line.text)).join('\n'), key).toBe(kirmaniOn(key).quote);
      pieces.push(...lines);
    }
    let named = 0;
    for (const piece of pieces) {
      for (const run of tafsirRuns(bookText(piece.text))) {
        const marked = rahmanMarks('أثنى علي عبدي')(run.text);
        expect(marked.map(one => one.text).join('')).toBe(run.text);
        named += marked.filter(one => one.mark === 'name').length;
      }
    }
    expect(named).toBeGreaterThan(0);
  });

  it("draws each of the Forty whole: every record, grade, compiler's text and Ibn Rajab paragraph joins back to the stored text", () => {
    const { entries } = forty as AppForty;
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) {
      expect(bookText(compiledWords(entry).text), `${entry.n}`).toBe(entry.text);
      const opening = bookText(fortyOpening(entry).text);
      expect(opening.length, `${entry.n}`).toBeGreaterThan(0);
      expect(entry.text.endsWith(opening), `${entry.n}`).toBe(true);
      for (const record of entry.records) {
        const { chain, saying } = recordWords(record);
        expect(joinsBack(record.text, chain ? [chain, saying] : [saying], /$^/), `${entry.n} ${record.book} ${record.number}`).toBe('');
      }
      for (const grade of entry.grades ?? []) expect(bookText(gradeWords(grade).text), `${entry.n} ${grade.by}`).toBe(grade.quote);
    }
    const paragraphs = (rajab as RajabChapter[]).flatMap(chapter => chapter.paragraphs);
    expect(paragraphs.some(paragraph => paragraph.turns?.length)).toBe(true);
    for (const paragraph of paragraphs) {
      const pieces = rajabPieces(paragraph).map(piece => piece.words);
      expect(joinsBack(paragraph.text, pieces, /\s/), `${paragraph.shamela}`).toBe('');
      for (const piece of pieces) expect(piece.cut === true).toBe(pieces.length > 1);
    }
  });

  it("draws each Sahih quote on a Companion's page whole, his names coloured as cuts of the book's words", () => {
    const sahihIn = (value: unknown): SahihQuote[] => (!value || typeof value !== 'object' ? []
      : [...('sahih' in value && Array.isArray(value.sahih) ? value.sahih as SahihQuote[] : []), ...Object.values(value).flatMap(sahihIn)]);
    const quotes = (people as AppPerson[]).flatMap(person => sahihIn(person).map(quote => ({ quote, names: [person.name, ...person.kunya.map(fact => fact.text), ...person.laqab.map(fact => fact.text)] })));
    expect(quotes.length).toBeGreaterThan(0);
    let named = 0;
    for (const { quote, names } of quotes) {
      const { isnad, lead, words } = sahihQuoteWords(quote, names);
      const place = `${quote.book} ${quote.n}`;
      expect(isnad ? bookText(isnad.text) : '', place).toBe(quote.isnad ?? '');
      expect([lead, ...words.map(piece => piece.passage)].map(piece => (piece ? bookText(piece.text) : '')).join(''), place).toBe(quote.words);
      named += words.filter(piece => piece.name).length;
      const part = !!quote.isnad || !!lead || words.length > 1;
      for (const piece of [isnad, lead, ...words.map(one => one.passage)]) if (piece) expect(piece.cut === true, place).toBe(part);
    }
    expect(named).toBeGreaterThan(0);
  });

  it("draws al-Zamakhshari's passage whole, sentence by sentence, with the names of the devices he uses outside his words (owner, 2026-12-05)", () => {
    const kashshaf = JSON.parse(readFileSync(join(ROOT, 'data/books/kashshaf.json'), 'utf8')) as KashshafData;
    expect(kashshaf.entries.length).toBeGreaterThan(0);
    let named = 0;
    const shown = new Map(kashshaf.entries.flatMap(([surah, from, to]) => Array.from({ length: to - from + 1 }, (_, i) => kashshafAt(kashshaf, `${surah}:${from + i}`)!))
      .map(found => [found.at, found] as const));
    expect(shown.size).toBeGreaterThan(0);
    kashshaf.entries.forEach(([surah, from], at) => {
      const found = shown.get(at);
      if (!found) return;
      const sentences = kashshafSentences(found);
      expect(sentences.map(one => bookText(one.passage.text)).join(''), `${surah}:${from}`).toBe(found.text);
      for (const one of sentences) {
        expect(one.passage.cut === true, `${surah}:${from}`).toBe(sentences.length > 1);
        if (one.said === null) continue;
        named++;
        expect(one.devices.length, `${surah}:${from}`).toBeGreaterThan(0);
        for (const device of one.devices) expect(BALAGHA_DEVICES).toContain(device);
      }
    });
    expect(named).toBeGreaterThan(0);
  });

  it("draws every page of the book reader whole: each paragraph is a cut of its entry, they join back to it, and its ayat are drawn as Quran as the page had them", () => {
    const book = <T,>(id: string) => JSON.parse(readFileSync(join(ROOT, `data/books/${id}.json`), 'utf8')) as T;
    const entriesOf: Record<string, () => BookEntry[]> = {
      sadi: () => sadiText(),
      kashshaf: () => kashshafEntries(book<KashshafData>('kashshaf')),
      ukbari: () => ukbariEntries(book<UkbariData>('ukbari')),
      kirmani: () => mutashabihEntries(book<MutashabihBookData>('kirmani')),
      iskafi: () => mutashabihEntries(book<MutashabihBookData>('iskafi')),
      zubayr: () => mutashabihEntries(book<MutashabihBookData>('zubayr')),
      siyar: () => headedEntries(book<SiyarBookData>('siyar')),
      itqan: () => headedEntries(book<ItqanBookData>('itqan')),
      gharib: () => wordBook('gharib').entries,
      mufradat: () => wordBook('mufradat').entries,
    };
    expect(Object.keys(entriesOf).sort()).toEqual([...READER_BOOKS].sort());
    for (const id of READER_BOOKS) {
      const entries = entriesOf[id]();
      expect(entries.length, id).toBeGreaterThan(0);
      entries.forEach((entry, at) => {
        const paragraphs = paragraphsOf(entry.text, { entry: at, from: 0, to: entry.text.length });
        const pieces = paragraphs.map(one => paragraphWords(id, entries, at, one.at, one.end));
        const gaps = [0, ...paragraphs.map(one => one.end)].map((from, i) => entry.text.slice(from, paragraphs[i]?.at ?? entry.text.length));
        expect(gaps.join('').trim(), `${id} ${at}`).toBe('');
        expect(pieces.map((piece, i) => gaps[i] + bookText(piece.words.text)).join('') + gaps[pieces.length], `${id} ${at}`).toBe(entry.text);
        pieces.forEach((piece, i) => {
          expect(piece.words.book).toBe(id);
          expect(piece.words.at).toBe(at);
          expect(piece.words.cut === true, `${id} ${at}`).toBe(bookText(piece.words.text) !== entry.text);
          expect(tafsirRuns(bookText(piece.words.text), piece.open), `${id} ${at}`).toEqual(runsIn(entry.text, paragraphs[i].at, paragraphs[i].end));
        });
      });
    }
  });

  it("draws every verse of Tuhfat al-Atfal whole: its two halves as the poem has them, each its own passage", () => {
    const verses = TUHFA_CHAPTERS.flatMap(chapter => chapter.verses);
    expect(verses.length).toBeGreaterThan(0);
    const places = new Set<number>();
    verses.forEach((verse, i) => {
      expect(tuhfaVerse(i + 1)).toBe(verse);
      const halves = tuhfaHalves(verse);
      expect(halves.map(half => bookText(half.text)), `${verse.number}`).toEqual([verse.first, verse.second]);
      for (const half of halves) {
        expect(half.book).toBe('tuhfa');
        expect(half.cut).toBeUndefined();
        places.add(half.at);
      }
    });
    expect(places.size).toBe(verses.length * 2);
  });

  const CITED = { 'adhkar-nawawi': 'adhkar', 'adhkar-nawawi-mustu': 'mustu', 'nataij-afkar': 'nataij' } as const;
  it("draws every quote of al-Nawawi and every grade in a dhikr's sources as the book's own words, each naming its own edition and place (al-Adhkar's report, Nata'ij's Shamela page), the place beside them and not inside", () => {
    let graded = 0;
    for (const item of ADHKAR) {
      for (const grade of item.grades) {
        graded++;
        expect(bookText(dhikrGradeWords(grade).text), item.id).toBe(grade.quote);
      }
      for (const line of adhkarQuotes(item)) expect(bookText(line.words.text), item.id).toBe(line.text);
      for (const citation of [item.citation, ...item.grades.map(grade => grade.citation), ...[...(item.fixes ?? []), ...(item.reportFixes ?? [])].map(fix => fix.citation)]) {
        const words = citedWords(citation, item.occasionQuote);
        expect(words.book, citation.url).toBe(CITED[citation.source]);
        expect(words.at, citation.url).toBe(citation.source === 'nataij-afkar' ? shamelaPage(citation.url) : citation.report);
      }
      expect(citedWords(item.citation, item.occasionQuote).at, item.id).toBe(dhikrReport(item).at);
      const lines = referenceGroups(dhikrSources(item)).flatMap(group => group.lines).filter(line => line.words);
      expect(lines.map(line => bookText((line.words as Passage).text)).sort(), item.id).toEqual([...new Set(item.grades.map(grade => grade.quote))].sort());
    }
    expect(graded).toBeGreaterThan(0);
  });

  it("names the cut of Ibn Qutaybah's meaning in a quiz's sources: one unbroken stretch of the entry it explains, word for word", () => {
    const asked = Object.keys(gharib.meanings).map(Number);
    expect(asked.length).toBeGreaterThan(0);
    for (const at of asked) {
      const words = gharibMeaning(gharib, at);
      expect(words.at).toBe(gharibPassage(gharib, at).at);
      expect(words.cut).toBe(true);
      expect(bookText(gharibPassage(gharib, at).text), `${at}`).toContain(bookText(words.text));
    }
  });

  it("draws a quiz's book passage as cuts of the book with our «…» or joining mark between them, never a changed word (owner, 2026-12-07)", () => {
    const drawn = (pieces: readonly BookPiece[]) => pieces.map(piece => ('words' in piece ? bookText(piece.words.text) : piece.mark)).join('');
    const asked = CHOICE_KINDS.flatMap(kind => kind.questions({ range: null, filters: {} }, 'medium', seededRandom(5))).filter(question => question.passage);
    expect(asked.length).toBeGreaterThan(0);
    for (const question of asked) {
      expect(question.passageWords, question.key).toBeDefined();
      expect(drawn(question.passageWords!), question.key).toBe(question.passage);
      expect(question.passageWords!.some(piece => 'words' in piece && !bookText(piece.words.text)), question.key).toBe(false);
      if (question.wholePassage) expect(drawn(question.wholeWords ?? []), question.key).toBe(question.wholePassage);
    }
  });

  it("draws a quiz prompt's book words as cuts of the book: they join back to the prompt above our own question line, in every kind that opens with a book's words", () => {
    const drawn = (pieces: readonly BookPiece[]) => pieces.map(piece => ('words' in piece ? bookText(piece.words.text) : piece.mark)).join('');
    const opening = [TUHFA_COMPLETE, BAYQUNIYYA_COMPLETE, ADHKAR_COMPLETE, SAHIH_KITAB, HADITH_NARRATOR, HADITH_COMPLETE];
    const asked = CHOICE_KINDS.flatMap(kind => kind.questions({ range: null, filters: {} }, 'medium', seededRandom(5)));
    expect(opening.filter(family => !asked.some(question => question.family === family))).toEqual([]);
    for (const question of asked.filter(each => opening.includes(each.family))) expect(question.promptWords, question.key).toBeDefined();
    for (const question of asked.filter(each => each.promptWords)) {
      const cut = question.promptArabic.lastIndexOf('\n');
      expect(drawn(question.promptWords!), question.key).toBe(cut > 0 ? question.promptArabic.slice(0, cut) : question.promptArabic);
      expect(question.promptWords!.some(piece => 'words' in piece && !bookText(piece.words.text)), question.key).toBe(false);
    }
  });

  it("cuts a passage's opening only where the passage opens with those very words", () => {
    const whole = passage('tuhfa', 0, 'يقول راجي عفو');
    expect(() => openingOf(whole, 'يقول راجى')).toThrow();
    expect(() => openingOf(whole, 'راجي')).toThrow();
    const cut = openingOf(whole, 'يقول راجي');
    expect([bookText(cut.text), cut.at, cut.cut]).toEqual(['يقول راجي', 0, true]);
    expect(openingOf(whole, 'يقول راجي عفو').cut).toBeFalsy();
  });

  it("refuses to hide words across two of a book's parts or outside the shown text, so no cut is left unnamed", () => {
    const parts = [{ book: 'sadi' as const, at: 0, text: 'أول' }, { book: 'sadi' as const, at: 1, text: 'ثان' }];
    expect(() => bookPieces(parts, '\n', 0, [[2, 5, '…']])).toThrow();
    expect(() => bookPieces(parts, '\n', 2, [[0, 1, '…']])).toThrow();
    const pieces = bookPieces(parts, '\n', 0, [[4, 5, '…']]);
    expect(pieces.map(piece => ('words' in piece ? [bookText(piece.words.text), piece.words.at, !!piece.words.cut] : piece.mark))).toEqual([['أول', 0, false], '\n', '…', ['ان', 1, true]]);
  });
});
