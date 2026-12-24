import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { siyarUrl } from '@shared/siyarPages';
import { describe, expect, it } from 'vitest';
import { loadIdentities } from '@/lib/catalog/identity';
import { loadCatalog } from '@/lib/catalog/loadCatalog';
import { plainName } from '@shared/quran/normalize';
import { allStories } from '@shared/history';
import { drawnReport, drawnRoute, reportHadith } from '@shared/stories/story';
import { findHadith } from '@shared/sahih';
import { sahihBook, type SahihBook } from '@/lib/catalog/sahihText';
import { sahihVolume } from '@/lib/knowledge/domains/hadith';
import { sadiPassages } from '@/lib/knowledge/domains/tafsir';
import { siraHeading } from '../../../scripts/graph/assembly/siraChapters';
import { STORY_WHEN } from '@/lib/catalog/storyWhen';
import { CHAPTER_OF_STORY, chapterOfBab, OTHER_CHAPTER } from '@/lib/catalog/storyChapters';
import { isHadithSource } from '@/lib/catalog/types';

// A story is told whole (owner, 2026-11-18: nothing is cut): each report's moments, joined, are the pages' text.
const SOURCES = 'data/history/sources';
const { events } = await loadCatalog();
const stories = events.filter(event => event.reports?.length);
const paragraphs = (slug: string, volume: number, page: number) => {
  const file = `${SOURCES}/${slug}/v${volume}/${page}.md`;
  return existsSync(file) ? readFileSync(file, 'utf8').split(/\n\s*\n/).map(text => text.trim()).filter(Boolean) : [];
};
const pagesText = (slug: string, volume: number, from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => paragraphs(slug, volume, from + i)).flat().join(' ');
const sahih = (book: SahihBook) => sahihBook(book).kitabs.flatMap(kitab => kitab.hadith);
const hadithUrl = (slug: string, n: number) => {
  if (slug === 'sahih-al-bukhari') return 'https://sunnah.com/bukhari:' + n;
  if (slug === 'sahih-muslim') return 'https://sunnah.com/muslim:' + n;
  throw Error('Unknown report source ' + slug);
};
const SAHIH: Record<string, ReturnType<typeof sahih>> = { 'sahih-al-bukhari': sahih('bukhari'), 'sahih-muslim': sahih('muslim') };
const hadithRoutes = (slug: string, hadith: number) => SAHIH[slug].find(item => item.n === hadith)!.routes.map(route => route.text);
const bare = (text: string) => text.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
const sadi = sadiPassages();
const reports = stories.flatMap(story => story.reports!.map((report, i) => [`${story.slug} report ${i + 1}`, report] as const));

describe('sira stories', () => {
  it('has some to check', () => expect(stories.length).toBeGreaterThan(0));

  it.each(reports)('%s is the pages word for word, chain and all', (_, report) => {
    const body = report.moments.map(moment => moment.text).join(' ');
    const told = report.isnad ? `${report.isnad} ${body}` : body;
    // A hadith is told whole, from its chain to its last word: one of the routes its number has in the book.
    if (isHadithSource(report.source)) return expect(hadithRoutes(report.source.slug, report.source.hadith)).toContain(told);
    const { slug, volume, page, endPage = page } = report.source;
    expect(pagesText(slug, volume, page, endPage)).toContain(told);
    expect(pagesText(slug, volume, page, page)).toContain((report.isnad ?? body).slice(0, 20));
    expect(pagesText(slug, volume, endPage, endPage)).toContain(body.slice(-20));
  });

  it.each(reports)('%s ends where the source says who has it, when it does', (_, report) => {
    if (isHadithSource(report.source)) return expect(report.grading).toBeUndefined();
    const { slug, volume, page, endPage = page } = report.source;
    const text = pagesText(slug, volume, page, endPage + 1);
    const body = report.moments.map(moment => moment.text).join(' ');
    const after = text.slice(text.indexOf(body) + body.length).replace(/^[\s،,.]+/, '');
    if (report.grading) expect(after.startsWith(report.grading)).toBe(true);
    else expect(after).not.toMatch(/^(أخرجه|رواه)/);
  });

  it('links each report to its page', () => {
    for (const report of stories.flatMap(story => story.reports!)) {
      const { source } = report;
      expect(source.url).toBe(isHadithSource(source) ? hadithUrl(source.slug, source.hadith) : siyarUrl(source.volume, source.page));
    }
  });

  it('links the evidence for its ayat to its page', () => {
    for (const evidence of stories.flatMap(story => story.ayat ?? []).flatMap(ayat => [...ayat.evidence, ...(ayat.others ?? []).flatMap(other => other.evidence)])) {
      if ('hadith' in evidence) expect(evidence.url).toBe(hadithUrl(evidence.source, evidence.hadith));
      else if (evidence.source === 'siyar-alam-al-nubala-risalah') expect(evidence.url).toBe(siyarUrl(evidence.volume!, evidence.page));
    }
  });

  it('quotes the evidence for its ayat as the books print it', () => {
    for (const evidence of stories.flatMap(story => story.ayat ?? []).flatMap(ayat => [...ayat.evidence, ...(ayat.others ?? []).flatMap(other => other.evidence)])) {
      const text =
        'hadith' in evidence
          ? hadithRoutes(evidence.source, evidence.hadith).join('\n')
          : evidence.source === 'tafsir-sadi'
          ? sadi.filter(passage => passage.first <= evidence.page && evidence.page <= passage.last).map(passage => passage.text).join('\n')
          : pagesText(evidence.source, evidence.volume!, evidence.page, evidence.page);
      expect(text).toContain(evidence.quote);
    }
  });

  const turned = reports.flatMap(([name, report]) => report.moments.filter(moment => moment.turns).map(moment => [`${name}, «${moment.title}»`, moment, report] as const));

  it.each(turned)('%s is its turns put back together', (_, moment) => {
    expect(moment.turns!.map(turn => turn.text).join(' ')).toBe(moment.text);
    for (const turn of moment.turns!) if (turn.lead) expect(turn.text.startsWith(turn.lead)).toBe(true);
    // A lead-in is drawn above a bubble: on narration it would have nowhere to go and drop out of the text.
    for (const turn of moment.turns!) if (turn.lead) expect(turn.speaker).toBeDefined();
  });

  // A kunya changes with its case: «أن أبا سفيان أخبره», «في جواب أبي بكر».
  const kunyaForms = (name: string) => [name, name.replace(/^أبو /, 'أبا '), name.replace(/^أبو /, 'أبي ')].map(bare);

  // Owner, 2026-11-21: who speaks comes from the source, never our reading of a bare «فقال».
  it.each(turned)('%s names each speaker as the text or a book does', (_, moment, report) => {
    for (const turn of moment.turns!.filter(turn => turn.speaker)) {
      const { name } = turn.speaker!;
      if (turn.witness) {
        const { source, volume, page, quote } = turn.witness;
        // A quote that skips words marks the gap with « … »: each part is on the page as printed.
        for (const part of quote.split(' … ')) expect(paragraphs(source, volume, page).join('\n')).toContain(part);
        // «ﷺ» is said of the Prophet alone, so a note that gives the answer as his names him.
        if (turn.speaker!.person === 'prophet-muhammad' && quote.includes('ﷺ')) continue;
        expect(kunyaForms(name).some(form => bare(quote).includes(form))).toBe(true);
      } else if (turn.teller) {
        // Owner, 2026-11-22: the teller's own «قلت» is his: the lead says «I said», and the chain names him as the one telling.
        expect(bare(turn.lead ?? '')).toMatch(/^(?:قالت?:? )?(?:ثم )?[فو]?قل(?:ت|نا)(?::? [^:]+)?:?$/);
        // «قلت في نفسي» was thought, not said.
        expect(bare(turn.lead ?? '')).not.toMatch(/نفسي/);
        expect(kunyaForms(name).some(form => bare(report.isnad ?? '').includes(form))).toBe(true);
      } else expect(bare(turn.lead ?? '')).toContain(bare(name));
    }
  });

  it("gives each speaker's words to the person his written name begins, so a changed `person` fails (review of #1770)", () => {
    const people = loadIdentities();
    const alsoCalled: Record<string, readonly string[]> = {
      'prophet-muhammad': ['النبي ﷺ', 'نبي الله ﷺ'],
      'abdullah-ibn-ubayy': ['ابن أبي'],
      'usayd-ibn-al-hudayr': ['أسيد بن حضير'],
      'al-abbas-ibn-abd-al-muttalib': ['عباس'],
    };
    const calledInStory: Record<string, readonly string[]> = {
      'islam-of-amr-ibn-absah prophet-muhammad': ['ذلك الرجل'],
      'the-ifk abu-bakr-as-siddiq': ['أبي'],
    };
    const named = stories.flatMap(({ slug, reports: told }) => told!.flatMap(report => report.moments.flatMap(moment => moment.turns ?? []))
      .flatMap(({ speaker }) => (speaker?.person ? [{ slug, name: bare(speaker.name), person: speaker.person }] : [])));
    expect(named.length).toBeGreaterThan(0);
    const wrong = named.filter(({ slug, name, person }) => !`${bare(people.get(person)?.name ?? '')} `.startsWith(`${name} `)
      && ![...alsoCalled[person] ?? [], ...calledInStory[`${slug} ${person}`] ?? []].includes(name));
    expect(wrong).toEqual([]);
  });

  it('says who a speaker is beside his name only where the text names him from the narrator\'s side («أمّنا», «أمي»), owner 2026-12-12', () => {
    const told = reports.flatMap(([, report]) => report.moments.flatMap(moment => moment.turns ?? [])).flatMap(turn => (turn.speaker?.who ? [turn.speaker] : []));
    expect(told.length).toBeGreaterThan(0);
    for (const speaker of told) expect(bare(speaker.name), speaker.name).toMatch(/(?:ي|نا)$/u);
  });

  it('names only people with a record (docs/person-identity.md)', () => {
    const people = new Set(readdirSync('data/entities/people').map(file => file.replace(/\.json$/, '')));
    const named = stories.flatMap(story => [...story.people.map(p => p.person), ...(story.ayat ?? []).flatMap(a => (a.about ? [a.about] : [])), ...story.reports!.flatMap(r => r.moments.flatMap(m => [...m.people, ...(m.turns ?? []).flatMap(t => (t.speaker?.person ? [t.speaker.person] : []))]))]);
    expect(named.filter(slug => !people.has(slug))).toEqual([]);
  });
});

// «قصص السيرة» (owner, 2026-11-23): a story is on a year only where a source gives it that year, and al-Bukhari's chapters keep his order.
const built = allStories();
describe('sira stories by year and chapter', () => {
  const slugs = new Set(built.map(story => story.slug));

  it('draws its bubbles on the Sahih hadith page too, because its words are one whole route of that hadith (owner, 2026-12-21)', () => {
    const drawn = built.flatMap(story => story.reports.filter(drawnReport).flatMap(told => {
      const cited = reportHadith(told);
      return cited ? [{ story: story.slug, told, routes: findHadith(sahihBook(cited.book), cited.n)?.hadith.routes ?? [] }] : [];
    }));
    expect(drawn.length).toBeGreaterThan(0);
    expect(drawn.filter(({ told, routes }) => drawnRoute(told, routes) < 0).map(({ story, told }) => `${story} ${told.cite}`)).toEqual([]);
  });

  it('dates and places only stories that exist', () => {
    expect(Object.keys(STORY_WHEN).filter(slug => !slugs.has(slug))).toEqual([]);
    expect(Object.keys(CHAPTER_OF_STORY).filter(slug => !slugs.has(slug))).toEqual([]);
  });

  it('shows the quote that gives every year a story is on', () => {
    expect(built.filter(story => story.when?.pages.some(page => page !== 'before') && !story.when.refs.length).map(story => story.slug)).toEqual([]);
  });

  it('quotes a year heading of the Siyar only where its page prints it', () => {
    for (const when of Object.values(STORY_WHEN)) {
      if (when.kind !== 'siyar') continue;
      expect(readFileSync(`${SOURCES}/siyar-alam-al-nubala-risalah/v${when.volume}/${when.page}.md`, 'utf8')).toContain(when.quote);
    }
  });

  it("takes a year from al-Bukhari's heading only where the heading names a year", () => {
    for (const when of Object.values(STORY_WHEN)) if (when.kind === 'bab') expect(siraHeading(when.hadith)).toContain('سنة');
  });

  it('has a chapter for every heading of the sira in al-Bukhari, from «باب مبعث النبي ﷺ» on', () => {
    const { kitabs } = sahihVolume('bukhari');
    const start = kitabs.find(kitab => kitab.n === 63)!.babs.find(bab => plainName(bab.title).includes('مبعث'))!.from;
    const end = kitabs.find(kitab => kitab.n === 64)!.to;
    for (let hadith = start; hadith <= end; hadith++) {
      const bab = siraHeading(hadith);
      if (bab) expect(() => chapterOfBab(bab), bab).not.toThrow();
    }
  });

  it('keeps each chapter whole, with the stories of no chapter last', () => {
    const runs = built.map(story => story.chapter).filter((chapter, i, all) => chapter !== all[i - 1]);
    expect(runs).toEqual([...new Set(runs)]);
    expect(runs.at(-1)).toBe(OTHER_CHAPTER);
  });
});
