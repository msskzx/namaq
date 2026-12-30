import type { AppCite, AppPersonLink } from '../../../../shared/battles/battle';
import { quranpediaPage } from '../../../../shared/readerBooks';
import { ayatOf, type AppReport, type AppStory, type AppStoryAyat, type StoryWhenApp } from '../../../../shared/stories/story';
import type { GraphEvent } from './events';
import type { GraphStory } from './stories';
import { anchored, digits, hadith, siyar } from './historyCites';

type Report = GraphStory['reports'][number];
type Verse = Report['verses'][number];
type Quote = NonNullable<Verse['evidence']>[number];

function citation(ref: Quote): AppCite {
  const { source, quote: text, volume, page, url } = ref;
  if (source === 'siyar-alam-al-nubala-risalah') return siyar(volume, page, text);
  if (source === 'tafsir-sadi') return { text, cite: digits('تفسير السعدي، ص ' + page), url: quranpediaPage('sadi', 1, page) };
  if (source !== 'kawkab-wahhaj' && source !== 'fath-al-bari') throw Error('Unknown story witness ' + source);
  const book = source === 'kawkab-wahhaj' ? 'الكوكب الوهاج للهرري' : 'فتح الباري لابن حجر';
  return { text, cite: digits(book + '، ج ' + volume + '، ص ' + page), url };
}

function reportSource(report: Report) {
  if (report.hadith) return hadith(report.hadith.edition.slug, report.hadith.number, '');
  const source = report.source;
  if (!source) throw Error('Missing report source ' + report.id);
  return siyar(source.volume, source.page, '', source.endPage);
}

function placement(story: GraphStory, years: (event: string) => AppCite[]): StoryWhenApp | undefined {
  const when = story.when;
  if (!when) return;
  if (when.kind === 'before') return { pages: ['before'], refs: [] };
  if (when.kind === 'bab') return { pages: [when.year], refs: [hadith('bukhari', when.hadith, when.quote)] };
  if (when.kind === 'siyar') {
    const [, volume, page] = /\/v(\d+)\/(\d+)\.md$/.exec(when.path)!;
    return { pages: [when.year], refs: [siyar(Number(volume), Number(page), when.quote)] };
  }
  const refs = years(when.event);
  if (!refs.length) throw Error('Missing placement source ' + story.event);
  return { pages: [when.year], refs };
}

export function storyView(story: GraphStory, event: GraphEvent, person: (slug: string) => AppPersonLink,
  years: (event: string) => AppCite[]): AppStory {
  const ranges = new Map<string, AppStoryAyat>();
  const people = new Set(event.links.filter(e => e.kind === 'INVOLVED_IN' || e.kind === 'SPEAKS_IN').map(e => JSON.parse(e.source)[1] as string));
  const reports = story.reports.map((report): AppReport => {
    const { cite, url } = reportSource(report);
    const drawn = report.moments.every(m => m.turns?.length);
    const reading: AppReport = {
      cite, url: url!, isnad: report.chainText, grading: report.grading,
      moments: report.moments.map(m => ({
        title: m.title, text: m.text, people: m.people.map(person),
        turns: drawn ? m.turns?.map(t => ({
          text: t.lead ? t.text.slice(t.lead.length).trimStart() : t.text, lead: t.lead, speaker: t.speaker,
          witness: t.witness ? citation(t.witness) : undefined,
        })) : undefined,
      })),
    };
    for (const verse of report.verses) {
      const { kind, from, to, attribution, about, others } = verse;
      const relation = kind === 'RECITED' ? 'RECITED_IN' : 'REVEALED_ABOUT';
      for (const address of ayatOf(from, to)) {
        if (!event.links.some(e => e.kind === relation && e.target === event.id && e.source === JSON.stringify(['AYAH', address]) &&
            (kind !== 'RECITED' || e.evidence.includes(report.witness)))) {
          throw Error('Missing story verse ' + address + ' ' + event.id);
        }
      }
      const key = JSON.stringify([kind, from, to, attribution, about]);
      const refs = verse.evidence?.map(citation) ?? [{ text: verse.quote, cite, url }];
      const previous = ranges.get(key);
      if (previous) {
        previous.refs.push(...refs);
        if (!previous.reports.includes(reading)) previous.reports.push(reading);
        continue;
      }
      const label = kind === 'RECITED' ? 'ما قرأه' : 'نزل فيه';
      ranges.set(key, {
        kind, label: attribution ? label + ' ' + attribution : label, from, to, refs, reports: [reading],
        about: about ? person(about) : undefined,
        others: others?.map(o => ({ text: o.label + ': «' + o.evidence[0].quote + '»', refs: o.evidence.map(citation) })),
      });
    }
    return reading;
  });
  const { name, chapter, tags, place } = story;
  if (place && event.placeQuote?.slice(place.start, place.end) !== place.term) throw Error('Detached story place ' + story.event);
  const positions = new Map(event.order?.map((id, n) => [JSON.parse(id)[1], n]));
  const rank = (person: string) => person === 'prophet-muhammad' ? -1 : positions.get(person) ?? Infinity;
  const ordered = [...people].sort((a, b) => rank(a) - rank(b));
  return {
    slug: JSON.parse(event.id)[1], name, chapter, tags, reports, people: ordered.map(person), ayat: [...ranges.values()],
    when: placement(story, years), place: place && { value: place.term, refs: [anchored({ anchor: place.anchor, quote: event.placeQuote! })] },
  };
}
