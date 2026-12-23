import { holdsTerms } from '../../../../shared/quran/searchAll';
import type { SahihBook, SahihHadith } from '../../../../shared/sahih';
import { storyMatch } from '../../../../shared/stories/storyMatch';
import { evidence, type GraphDb } from './db';
import type { Placement } from './events';

type Span = { start: number; end: number };
type Citation = { source: string; volume: number; volumeLabel: string; page: number; quote: string; url: string };
type Turn = {
  text: string; lead?: string; speaker?: { name: string; person?: string; who?: string };
  witness?: Citation; teller?: true;
};
type Verse = Span & {
  quote: string; from: string; to: string; kind: 'RECITED' | 'REVEALED_ABOUT'; about?: string;
  attribution?: string; evidence?: Citation[]; others?: { label: string; evidence: Citation[] }[];
};
type Selection = { witness: string; moments: (Span & { id: string; title: string })[] };
type Printed = Span & {
  id: string; event: string; name: string; report: string; route: number; origin: 'catalog'; sourceHash: string;
  chainText?: string; quote: string; verses: Verse[]; grading?: string;
  moments: (Span & { people: string[]; turns?: Turn[] })[];
  basis?: { path: string; hash: string; quote: string };
  pages?: (Span & { hash: string; path: string; page: number })[];
  source?: { slug: string; volume: number; volumeLabel: string; page: number; endPage?: number; url: string };
};
type Witness<T> = { witness: { id: string; hash: string; payload: T } };
type Hadith = { id: string; edition: SahihBook; hadith: SahihHadith; source: { hash: string } };
type StoryRow = {
  event: string; ordinal: number; chapter: string; tags: string; search: string; place: string | null;
  reports: string; name: string | null; whenText: string | null;
};
type Place = Span & { term: string; hash: string; source: string; anchor: string };

const storySql = `
  SELECT s.*, json_extract(e.record, '$.witness.payload.name') AS name,
    json_extract(i.record, '$.when') AS whenText
  FROM story s
  LEFT JOIN event_reader i ON i.event = s.event
  LEFT JOIN evidence e ON e.id = json_extract(s.reports, '$[0].witness')`;

function header({ event, ordinal, chapter, tags, search, place, reports, name, whenText }: StoryRow) {
  const selections: Selection[] = JSON.parse(reports);
  if (!name || !selections.length) throw Error('Incomplete story ' + event);
  return {
    event, ordinal, chapter, tags: JSON.parse(tags) as string[], name, search, selections,
    place: place ? JSON.parse(place) as Place : undefined,
    when: whenText ? JSON.parse(whenText) as Placement : undefined,
  };
}

const words = (text: string) => text.replace(/\s+/gu, ' ');

function passages(source: Printed, selected: Selection) {
  if (!selected.moments.length || source.moments.length !== selected.moments.length || source.end - source.start !== source.quote.length) {
    throw Error('Incomplete story report ' + selected.witness);
  }
  const moments = selected.moments.map(({ id, title, start, end }, index) => {
    const span = source.moments[index];
    if (span.start !== start || span.end !== end || start < source.start || end > source.end || start >= end) {
      throw Error('Invalid story span ' + id);
    }
    const text = source.quote.slice(start - source.start, end - source.start);
    if (span.turns && words(span.turns.map(t => t.text).join(' ')) !== words(text)) throw Error('Changed story speech ' + id);
    return { ...span, id, title, text };
  });
  if (words(moments.map(m => m.text).join(' ')) !== words(source.quote)) throw Error('Changed story passage ' + selected.witness);
  return moments;
}

export function graphStories(db: GraphDb) {
  async function list() {
    return (await db.getAllAsync<StoryRow>(storySql + ' ORDER BY s.ordinal')).map(header);
  }

  async function index(event: string) {
    const row = await db.getFirstAsync<StoryRow>(storySql + ' WHERE s.event = ?', event);
    return row ? header(row) : undefined;
  }

  async function hadithSource({ event, report, route, start, end, sourceHash, quote }: Printed) {
    const link = await db.getFirstAsync<{ id: string }>(
      "SELECT id FROM relation WHERE source = ? AND target = ? AND kind = 'TOLD_IN'", event, report,
    );
    const ref = JSON.stringify(['canonical', report]);
    const { witness: { payload } } = await evidence<Witness<Hadith>>(db, ref);
    const printed = payload.hadith.routes[route];
    if (!link || payload.id !== report || payload.source.hash !== sourceHash || printed?.text.slice(start, end) !== quote) {
      throw Error('Detached story report ' + report);
    }
    return { edge: link.id, ref, edition: payload.edition, number: payload.hadith.n, pages: printed.pages,
      volume: printed.volume, shamela: printed.shamela };
  }

  async function open(story: StoryHeader, selection: Selection) {
    const { witness } = selection;
    const { witness: { hash, payload } } = await evidence<Witness<Printed>>(db, witness);
    if (payload.origin !== 'catalog' || payload.event !== story.event || payload.name !== story.name ||
        JSON.stringify(['canonical', payload.id]) !== witness) throw Error('Mismatched story ' + witness);
    const attested = await db.getFirstAsync('SELECT ref FROM citation WHERE subject = ? AND ref = ?', story.event, witness);
    if (!attested) throw Error('Unattested story ' + witness);
    const moments = passages(payload, selection);
    const hadith = payload.pages ? undefined : await hadithSource(payload);
    return { ...payload, hash, witness, moments, hadith };
  }

  async function byId(event: string) {
    const story = await index(event);
    if (!story) return;
    const reports = await Promise.all(story.selections.map(selection => open(story, selection)));
    return { ...story, reports };
  }

  async function moment(event: string, id: string) {
    const story = await index(event);
    const selection = story?.selections.find(r => r.moments.some(m => m.id === id));
    if (!story || !selection) return;
    const report = await open(story, selection);
    return { report, moment: report.moments.find(m => m.id === id)! };
  }

  async function search(query: string) {
    return (await list()).filter(story => storyMatch(story.event, story.search, query)).map(story => {
      const first = story.selections[0];
      const match = first.moments.find(m => holdsTerms(m.title, query));
      return { event: story.event, witness: first.witness, moment: match?.id };
    });
  }

  return { list, byId, story: (slug: string) => byId(JSON.stringify(['EVENT', slug])), moment, search };
}

export type StoryHeader = ReturnType<typeof header>;
export type GraphStory = NonNullable<Awaited<ReturnType<ReturnType<typeof graphStories>['byId']>>>;
