import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import gharib from './data/quran/gharib';
import mufradat from './data/quran/mufradat';
import { bookText } from './bookText';
import { AYAH_NUMBER, gharibPassage, mufradatPassage } from './quran/gharib';
import { raghibOpeningPassage } from './quran/wordFace';
import { tafsirRuns } from './quran/tafsirSadi';
import { mukhtarEntry, mukhtarHead, mukhtarOfHeading, mukhtarSentence, mukhtarSize } from './lexicon/mukhtar';
import { TRAIT_HEADINGS } from './tarajimTraits';
import maqayis from './data/lexicon/maqayis';
import { ADHKAR, dhikrReport, dhikrSaying, dhikrVirtue } from './adhkar';
import { maqayisEntry } from './lexicon/maqayis';
import itqan from './data/quran/itqanBalagha';
import balaghaTerms from './data/quran/balaghaTerms';
import { itqanPassage } from './quran/itqanBalagha';
import { examplesOf, termPassage } from './quran/balaghaTerms';
import answers from './data/quran/mutashabihAnswers';
import { cardAnswers } from './quran/mutashabih/bookAnswer';
import ukbari from './data/quran/irabUkbari';
import { ukbariAt, ukbariPassage } from './quran/irab';
import { sadiPassages, tafsirSadiOf } from './quran/tafsirSadiData';
import sadiFile from './data/quran/tafsirSadi.json';

const ROOT = join(__dirname, '..');
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory() ? (entry.name === 'node_modules' || entry.name === 'data' ? [] : files(join(dir, entry.name)))
    : /\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : []);
const code = ['mobile/src', 'shared', 'src'].flatMap(dir => files(join(ROOT, dir))).map(path => ({ path: relative(ROOT, path), text: readFileSync(path, 'utf8') }));
const using = (pattern: RegExp) => code.filter(file => file.path !== 'shared/bookText.ts' && pattern.test(file.text)).map(file => file.path).sort();

// see docs/release-plan.md
const READERS = ['shared/adhkar.ts', 'shared/hadith/bayquniyya.ts', 'shared/lexicon/maqayis.ts', 'shared/lexicon/mukhtar.ts', 'shared/quran/balaghaTerms.ts', 'shared/quran/gharib.ts',
  'shared/quran/irab.ts', 'shared/quran/itqanBalagha.ts', 'shared/quran/mutashabih/bookAnswer.ts', 'shared/quran/tafsirSadiData.ts', 'shared/quran/wordFace.ts'];
const DRAWERS = ['mobile/src/ui/Preserved.tsx'];
const STILL_STRINGS = ['mobile/src/components/QuizChoice.tsx'];
const STILL_RUNS: Record<string, readonly string[]> = {
  tafsirRuns: ['mobile/src/components/quran/text/BookRuns.tsx', 'mobile/src/components/scenes/RahmanPage.tsx'],
  kashshafRuns: ['mobile/src/components/BalaghaSheet.tsx'],
  nameRuns: ['mobile/src/components/scenes/RahmanPage.tsx'],
  quoteRuns: [],
  runsIn: ['mobile/src/screens/book.tsx'],
};
const STILL_TEXT_READS = ['mobile/src/components/IbnRajab.tsx', 'mobile/src/components/RahmanScene.tsx', 'mobile/src/components/scenes/RahmanPage.tsx',
  'mobile/src/ui/SourceLine.tsx'];
const STILL_IMPORT_BOOKS = [
  'mobile/src/components/BalaghaSheet.tsx', 'mobile/src/components/BalaghaTerm.tsx', 'mobile/src/components/FortyHadith.tsx', 'mobile/src/components/GharibSheet.tsx', 'mobile/src/components/HomeFeed.tsx',
  'mobile/src/components/MutashabihFace.tsx', 'mobile/src/components/QuizLook.tsx', 'mobile/src/components/TermSheet.tsx', 'mobile/src/components/WordFace.tsx',
  'mobile/src/components/WordSheet.tsx', 'mobile/src/components/scenes/RahmanPage.tsx', 'mobile/src/lib/ayahPage.ts', 'mobile/src/lib/hadith.ts', 'mobile/src/lib/readerBook.ts',
  'mobile/src/lib/sahih.ts', 'mobile/src/lib/searchAll.ts', 'mobile/src/screens/balaghaTerm.tsx', 'mobile/src/screens/balaghaTerms.tsx',
];
const BOOK_DATA = /from '@shared\/data\/(lexicon\/|quran\/(gharib|mufradat|tafsirSadi|kashshaf|irab|irabUkbari|balaghaTerms|itqanBalagha|mutashabihKirmani|mutashabihIskafi|mutashabihZubayr|mutashabihAnswers|rahmanHadith)|hadith\/)/;

describe("a book's words reach the screen only through Preserved, as the book has them (owner, 2026-12-04)", () => {
  it('makes a passage only in the named readers, and reads its words out only where it draws them', () => {
    expect(using(/import\s+(?!type\b)[^;]*?from\s*'[./@a-z]*bookText'/)).toEqual([...READERS, ...DRAWERS].sort());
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

  it("names the cut of a dhikr's saying: each part is one unbroken stretch of its report, word for word, and says when it is cut", () => {
    const sayings = ADHKAR.map(item => ({ item, parts: dhikrSaying(item) })).filter(({ parts }) => parts.length);
    expect(sayings.length).toBeGreaterThan(0);
    for (const { item, parts } of sayings) {
      const report = bookText(dhikrReport(item).text);
      for (const part of parts) {
        expect(report, `${item.id}: «${bookText(part.text)}»`).toContain(bookText(part.text));
        expect(part.cut === true, item.id).toBe(bookText(part.text) !== report);
      }
      expect(parts.map(part => bookText(part.text)).join(' '), `${item.id}: what the card says`).toBe(item.content.kind === 'text' && item.content.text);
      const worth = dhikrVirtue(item);
      if (worth) expect(report, `${item.id}: its virtue`).toContain(bookText(worth.text));
    }
  });

  it("draws every answer of the mutashabih books as stored, named as a cut of its book's section", () => {
    const shown = Object.keys(answers).flatMap(id => cardAnswers([{ id }], answers));
    expect(shown.length).toBe(Object.keys(answers).length);
    expect(new Set(shown.map(answer => `${answer.passage.book} ${answer.passage.at}`)).size).toBe(shown.length);
    for (const answer of shown) {
      expect(answer.passage.cut, answer.id).toBe(true);
      expect(bookText(answer.passage.text), answer.id).toBe(answers[answer.id][0]);
      expect(tafsirRuns(bookText(answer.passage.text)).map(run => run.text).join(''), answer.id).toBe(answers[answer.id][0]);
    }
  });

  it("draws al-Sa'di on every ayah and al-Ukbari on every entry whole: the passages join back to the stored text", () => {
    const rows = (sadiFile as unknown as { passages: [number, number, number][] }).passages;
    const keys = [...new Set([...rows.flatMap(([surah, from, to]) => Array.from({ length: to - from + 1 }, (_, i) => `${surah}:${from + i}`)),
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
      expect(entry[4], `mukhtar ${at}: the host's page mark is not the book's`).not.toMatch(/⦗/);
      expect(bookText(one.text), `mukhtar ${at}`).toBe(entry[4]);
      expect(tafsirRuns(bookText(one.text)).map(run => run.text).join(''), `mukhtar ${at}`).toBe(entry[4]);
    }
  });

  it("draws every entry of Maqayis al-Lugha whole, with none of the editor's footnotes or their marks", () => {
    expect(maqayis.entries.length).toBeGreaterThan(0);
    maqayis.entries.forEach((entry, at) => {
      const one = maqayisEntry(maqayis, at).passage;
      expect(one.cut, `maqayis ${at}`).toBeUndefined();
      expect(entry[4], `maqayis ${at}`).not.toMatch(/\(\^|\(¬|_{5}|<|محققه|بدأت تحقيق|هارون\s*$|الفراغة من كتابة/);
      expect(tafsirRuns(bookText(one.text)).map(run => run.text).join(''), `maqayis ${at}`).toBe(entry[4]);
    });
  });

  it("names the cut of a Mukhtar sentence: one stretch of the entry between al-Razi's full stops, word for word", () => {
    const traits = Object.values(TRAIT_HEADINGS);
    expect(traits.length).toBeGreaterThan(0);
    for (const [heading, holding] of traits) {
      const found = mukhtarOfHeading(heading)!;
      const one = mukhtarSentence(found.at, holding)!;
      const whole = found.entry[4];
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
      const whole = mukhtarEntry(at).entry[4];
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
});
