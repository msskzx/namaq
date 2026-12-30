import { describe, expect, it } from 'vitest';
import { ADHKAR, ADHKAR_OCCASIONS, adhkarFor, dhikrById, dhikrReport, dhikrTarget, REPORT_NUMBER, stepAt, type AdhkarCitation, type Dhikr, type SahihCitation } from './adhkar';
import { bookText } from './bookText';
import { tafsirRuns } from './quran/tafsirSadi';
import witness from './adhkar/author-excerpts.json';
import { SOURCES } from './sources';
import { findHadith } from './sahih';
import { sahihVolume } from '../src/lib/knowledge/domains/hadith';

const reports = new Map(Object.entries(witness.reports));
const grading = new Map(Object.entries(witness.grading));

function printed(item: Dhikr): string[] {
  if (item.content.kind !== 'text') return [];
  if (item.content.parts) return [...item.content.parts];
  let text = item.content.text;
  for (const fix of item.fixes ?? []) text = text.replace(fix.reads, fix.printed);
  return [text];
}

function authorReport(report: number | undefined) {
  const text = reports.get(String(report));
  expect(text, `missing al-Adhkar report ${report}`).toBeTruthy();
  return text!.join('\n');
}

const sahihRoute = ({ book, n, shamela }: SahihCitation) => {
  const route = findHadith(sahihVolume(book).data, n)?.hadith.routes.find(each => each.shamela === shamela);
  if (!route) throw new Error(`no hadith ${book} ${n} on page ${shamela}`);
  return route;
};
const pageOf = ({ source: book, volume, page, report }: AdhkarCitation) => (book === 'nataij-afkar' ? grading.get(`nataij-${volume}-${page}`) : authorReport(report));
const source = (item: Dhikr) => (item.sahih ? sahihRoute(item.sahih).text : authorReport(item.citation.report));

describe('the al-Adhkar selection', () => {
  it('holds distinct items, each under the occasions it names', () => {
    expect(ADHKAR.length).toBeGreaterThan(0);
    expect(new Set(ADHKAR.map(item => item.id)).size).toBe(ADHKAR.length);
    for (const occasion of ADHKAR_OCCASIONS) {
      const selected = adhkarFor(occasion);
      expect(selected.length).toBeGreaterThan(0);
      expect(selected.every(item => item.occasions.includes(occasion))).toBe(true);
    }
  });

  it('returns the exact item for a source/search link and no fallback for an unknown id', () => {
    expect(dhikrById('evening-by-you')).toBe(adhkarFor('evening').find(item => item.id === 'evening-by-you'));
    expect(dhikrById('not-an-item')).toBeUndefined();
    expect(adhkarFor('morning').some(item => item.id === 'evening-by-you')).toBe(false);
    expect(adhkarFor('evening').some(item => item.id === 'morning-by-you')).toBe(false);
    expect(adhkarFor('sleep').filter(item => item.id === 'morning-evening-sleep-creator')).toHaveLength(1);
  });

  it('keeps every displayed word and supporting claim in its own author-only witness', () => {
    for (const item of ADHKAR) {
      const report = authorReport(item.citation.report);
      for (const part of printed(item)) expect(source(item)).toContain(part);
      for (const quote of [item.occasionQuote, item.noteQuote, item.virtueQuote, item.instructionQuote]) if (quote) expect(source(item)).toContain(quote);
      for (const collection of item.collections) expect(report).toContain(collection);
      expect(item.citation.volume).toBe(1);
      expect(item.citation.url).toBe(`https://shamela.ws/book/1956/${item.citation.page - 2}`);
      expect(SOURCES.find(source => source.id === item.citation.source)?.edition).toContain('١٤١٤');
    }
  });

  it("shows each report whole as al-Nawawi wrote it: only the edition's report number is cut, and only a cited fix changes a word", () => {
    for (const item of ADHKAR) {
      const report = authorReport(item.citation.report);
      let shown = bookText(dhikrReport(item).text);
      for (const fix of [...(item.fixes ?? []), ...(item.reportFixes ?? [])]) expect(report.split(fix.printed), `${item.id}: «${fix.printed}» once in the report`).toHaveLength(2);
      for (const fix of [...(item.fixes ?? []), ...(item.reportFixes ?? [])].reverse()) {
        expect(shown.split(fix.reads), `${item.id}: «${fix.reads}» once in the report`).toHaveLength(2);
        shown = shown.replace(fix.reads, fix.printed);
      }
      expect(`${report.match(REPORT_NUMBER)?.[0]}${shown}`, item.id).toBe(report);
    }
  });

  it('takes a report fix only from the second edition, for words outside the dhikr itself', () => {
    for (const item of ADHKAR) {
      for (const fix of item.reportFixes ?? []) {
        expect(fix.citation.source).toBe('adhkar-nawawi-mustu');
        if (item.content.kind === 'text') expect(item.content.text).not.toContain(fix.reads);
        const plain = (text: string) => text.replace(/[\u064B-\u0652\u0670]/g, '');
        expect(plain(fix.quote), `${item.id}: the second edition reads «${fix.reads}»`).toContain(plain(fix.reads));
      }
    }
  });

  it('shows the printed words, joined from their parts and corrected only where a cited source reads otherwise', () => {
    for (const item of ADHKAR) {
      if (item.content.kind !== 'text') continue;
      let shown = item.content.parts ? item.content.parts.join(' ') : printed(item)[0];
      for (const fix of item.fixes ?? []) {
        expect(shown.split(fix.printed), `${item.id}: «${fix.printed}» once`).toHaveLength(2);
        expect(shown.split(fix.reads), `${item.id}: «${fix.reads}» not already in the words`).toHaveLength(1);
        shown = shown.replace(fix.printed, fix.reads);
        const plain = (text: string) => text.replace(/[\u064B-\u0652\u0670]/g, '');
        expect(plain(fix.quote), `${item.id}: the source reads «${fix.reads}»`).toContain(plain(fix.reads));
        if (fix.citation.report) expect(authorReport(fix.citation.report)).toContain(fix.quote);
      }
      expect(item.content.text).toBe(shown);
    }
    expect(ADHKAR.flatMap(item => (item.fixes ?? []).map(fix => fix.citation.report))).toEqual([29, 214, 174, 225]);
  });

  it('bands the said words in the whole report, and each step\'s words in what is said', () => {
    for (const item of ADHKAR) {
      if (item.content.kind !== 'text') continue;
      const prose = tafsirRuns(item.sahih ? source(item) : bookText(dhikrReport(item).text)).filter(run => !run.quran).map(run => run.text);
      for (const phrase of item.content.parts ?? [item.content.text]) {
        expect(prose.some(run => run.includes(phrase)), `${item.id}: «${phrase}» inside one stretch of the report's prose`).toBe(true);
      }
      for (const step of item.steps ?? []) expect(item.content.text, `${item.id}: step «${step.quote}»`).toContain(step.quote);
    }
  });

  it("links a dhikr of the Sahihayn to its hadith there, every link on the page that prints it, and quotes each other narration in its book's own words", () => {
    const linked = ADHKAR.flatMap(item => item.sahih ?? []);
    expect(linked.length).toBeGreaterThan(0);
    for (const sahih of linked) {
      for (const place of [sahih, ...sahih.also]) expect(() => sahihRoute(place)).not.toThrow();
      if (sahih.judgment) expect(grading.get(`nataij-${sahih.judgment.citation.volume}-${sahih.judgment.citation.page}`)).toContain(sahih.judgment.quote);
    }
    for (const narration of ADHKAR.flatMap(item => item.narrations ?? [])) {
      const { lead = '', quote, differs } = narration;
      if ('book' in narration) expect(sahihRoute(narration).text).toContain(quote);
      else {
        expect(pageOf(narration.citation)).toContain(quote);
        expect(pageOf(narration.judgment.citation)).toContain(narration.judgment.quote);
      }
      expect(quote.startsWith(lead), quote).toBe(true);
      for (const words of differs) expect(quote.slice(lead.length)).toContain(words);
    }
  });

  it('has only attributed sahih/hasan judgments, quoted within their source context', () => {
    const words = { 'in-sahih': /^(صحيح (البخاري|مسلم|البخاري ومسلم)|صحيحي البخاري ومسلم|الصحيحين|صحيحيهما|رواه (البخاري|مسلم)|ثابت في الصحيح|أخرجه البخاري .*|جميع ما ذكره من ثلاثة أحاديث أخرجها مسلم)$/, 'sahih': /صحيح/, 'hasan': /حسن/, 'hasan-sahih': /حسن صحيح/, 'isnad-sahih': /بإسناد صحيح|صحيح الإ.?سناد/ };
    const pages = new Map(Object.entries(witness.gradingPages));
    for (const item of ADHKAR) {
      for (const grade of item.grades.filter(grade => grade.rank === 'in-sahih')) {
        if (grade.citation.source === 'adhkar-nawawi') {
          expect(item.collections, `${item.id}: the Sahih al-Nawawi names`).toContain(grade.quote);
          expect(grade.reportedBy).toBe('النووي');
        } else expect(grade.reportedBy).toBe('ابن حجر العسقلاني');
      }
      expect(item.grades.some(grade => grade.rank !== 'isnad-sahih'), `${item.id} needs a grade of the hadith, not only its chain`).toBe(true);
      for (const grade of item.grades) {
        expect(grade.quote).toMatch(words[grade.rank]);
        expect(grade.scholar.length).toBeGreaterThan(0);
        const { source, volume, page } = grade.citation;
        expect(SOURCES.some(entry => entry.id === source && entry.edition)).toBe(true);
        if (source === 'nataij-afkar') {
          const key = `nataij-${volume}-${page}`;
          const context = grading.get(key);
          expect(context, key).toContain(grade.quote);
          expect(grade.citation.url).toBe(`https://shamela.ws/book/30108/${pages.get(key)}`);
          if (item.content.kind === 'text') {
            const plain = (text: string) => text.replace(/[\u064B-\u0652\u0670]/g, '').replace(/[أإآ]/g, 'ا');
            const said = plain(item.content.text).split(/[\s،.]+/).filter(word => word.length > 3);
            const found = said.filter(word => plain(context!).includes(word.replace(/^و/, '')));
            expect(found.length, `${item.id}: ${key} is about another hadith`).toBeGreaterThanOrEqual(Math.min(3, said.length));
          }
        } else {
          expect(authorReport(grade.citation.report)).toContain(grade.quote);
          expect(grade.citation.url).toBe(item.citation.url);
        }
        if (grade.scholar === 'الترمذي' || grade.scholar === 'الحاكم أبو عبد الله') expect(grade.reportedBy).toBe('النووي');
      }
    }
    expect(dhikrById('waking-spirit')?.grades.map(grade => [grade.scholar, grade.rank])).toEqual([
      ['النووي', 'isnad-sahih'], ['ابن حجر العسقلاني', 'hasan'],
    ]);
  });

  it('gives a counter only the sourced target and the whole selection as its unit', () => {
    const counted = ADHKAR.filter(item => item.repeat);
    expect(counted.map(item => [item.citation.report, item.repeat!.count])).toEqual([[201, 7], [207, 3], [213, 3], [206, 100], [215, 4], [255, 3], [259, 3], [47, 2]]);
    for (const item of counted) {
      expect(item.repeat!.scope).toBe('whole-selection');
      expect(source(item)).toContain(item.repeat!.quote);
    }
    expect(dhikrById('morning-evening-wellness')?.repeat).toBeUndefined();
    expect(dhikrById('prayer-peace')?.repeat).toBeUndefined();
    expect(dhikrById('sleep-side')?.repeat).toBeUndefined();
    expect(dhikrById('waking-life')?.repeat).toBeUndefined();
  });

  it('splits a counter into steps only where the hadith names each step and its count', () => {
    const plain = (text: string) => text.replace(/[ً-ْٰ]/g, '').replace(/[أإآ]/g, 'ا');
    const said: Record<number, RegExp> = { 10: /عشرا/, 33: /ثلاثا? وثلاث[يو]ن/, 34: /اربعا? وثلاث[يو]ن/ };
    const stepped = ADHKAR.filter(item => item.steps);
    expect(stepped.length).toBeGreaterThan(0);
    for (const item of stepped) {
      expect(item.repeat, item.id).toBeUndefined();
      const words = item.content.kind === 'text' ? item.content.text : '';
      const places = item.steps!.map(step => words.indexOf(step.quote));
      expect(places, `${item.id}: every step in the words, in their order`).toEqual([...new Set(places)].filter(at => at >= 0).sort((a, b) => a - b));
      for (const step of item.steps!.filter(each => each.count > 1)) expect(plain(step.quote), `${item.id}: ${step.quote}`).toMatch(said[step.count]);
    }
    const item = stepped[0];
    const [first, second] = item.steps!;
    expect(stepAt(item, first.count - 1)).toMatchObject({ index: 0, said: first.count - 1 });
    expect(stepAt(item, first.count)).toMatchObject({ index: 1, said: 0 });
    expect(stepAt(item, first.count + second.count)?.index).toBe(2);
    expect(stepAt(item, dhikrTarget(item))).toMatchObject({ index: item.steps!.length - 1, said: item.steps!.at(-1)!.count });
  });

  it('counts the hundred after a prayer to its closing words, beside the form of thirty-four takbirs', () => {
    const [hundred, muaqqibat] = ['prayer-hundred', 'prayer-after-prayers'].map(id => dhikrById(id)!);
    expect([hundred, muaqqibat].map(dhikrTarget)).toEqual([100, 100]);
    expect(hundred.steps!.map(step => step.count)).toEqual([33, 33, 33, 1]);
    expect(muaqqibat.steps!.map(step => step.count)).toEqual([33, 33, 34]);
  });

  it('preserves both printed variants without manufacturing an evening substitution', () => {
    const morning = dhikrById('morning-by-you')!.content;
    const evening = dhikrById('evening-by-you')!.content;
    expect(morning.kind).toBe('text');
    expect(evening.kind).toBe('text');
    if (morning.kind !== 'text' || evening.kind !== 'text') throw new Error('expected report 208 text');
    expect(morning.text).toContain('وَبِكَ أمْسَيْنا');
    expect(evening.text).not.toContain('وَبِكَ أصْبَحْنا');
    expect(evening.text).toContain('وَإِلَيْكَ النُّشُورُ');
    expect(evening.text).not.toContain('المصير');
  });

  it('stores the Quran selection as positions, with no Quran wording or local font/display path', () => {
    const item = dhikrById('morning-evening-protection')!;
    expect(item.content).toEqual({ kind: 'quran', ranges: [
      { surah: 112, from: 1, to: 4 }, { surah: 113, from: 1, to: 5 }, { surah: 114, from: 1, to: 6 },
    ] });
    expect(item.repeat?.scope).toBe('whole-selection');
    expect(item.virtueQuote).toBe('تَكْفِيكَ مِنْ كُلّ شئ');
  });
});
