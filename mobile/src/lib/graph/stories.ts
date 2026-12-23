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
  LEFT JOIN source_record e ON e.id = json_extract(s.reports, '$[0].witness')`;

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

function printedTurns(id: string, text: string, turns: Turn[]) {
  const speech = turns.map(t => t.text).join(' ');
  if (speech === text) return turns;
  if (speech !== words(text)) throw Error('Changed story speech ' + id);
  const offsets = Array.from(text.matchAll(/\s+|\S/g), match => match.index);
  offsets.push(text.length);
  let at = 0;
  return turns.map(turn => {
    const start = offsets[at];
    const lead = turn.lead && text.slice(start, offsets[at + turn.lead.length]);
    const { text: spoken } = turn;
    const line = text.slice(start, offsets[at + spoken.length]);
    at += spoken.length + 1;
    return { ...turn, lead, text: line };
  });
}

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
    const turns = span.turns && printedTurns(id, text, span.turns);
    return { ...span, id, title, text, turns };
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

  function checkedRoute({ report, route, start, end, sourceHash, quote }: Printed, edge: string | null, record: Witness<Hadith>) {
    const ref = JSON.stringify(['canonical', report]);
    const { payload } = record.witness;
    const printed = payload.hadith.routes[route];
    if (!edge || record.witness.id !== ref || payload.id !== report || payload.source.hash !== sourceHash ||
        printed?.text.slice(start, end) !== quote) throw Error('Detached story report ' + report);
    return { edge, ref, edition: payload.edition, number: payload.hadith.n, pages: printed.pages,
      volume: printed.volume, shamela: printed.shamela };
  }

  async function hadithSource(source: Printed) {
    const link = await db.getFirstAsync<{ id: string }>(
      "SELECT id FROM relation WHERE source = ? AND target = ? AND kind = 'TOLD_IN'", source.event, source.report,
    );
    const ref = JSON.stringify(['canonical', source.report]);
    return checkedRoute(source, link?.id ?? null, await evidence<Witness<Hadith>>(db, ref));
  }

  async function roleSource(id: string) {
    const { witness: { payload } } = await evidence<Witness<Printed>>(db, JSON.stringify(['canonical', id]));
    if (payload.origin !== 'catalog' || payload.id !== id || payload.pages) throw Error('Invalid hadith role ' + id);
    return { ...payload, hadith: await hadithSource(payload) };
  }

  type SourceRow = { witness: string; record: string | null; attested: number; edge: string | null; book: string | null };

  function open(story: StoryHeader, selection: Selection, row?: SourceRow) {
    const { witness } = selection;
    if (!row?.record) throw Error('Missing source ' + witness);
    const record: Witness<Printed> = JSON.parse(row.record);
    const { id, hash, payload } = record.witness;
    if (id !== witness || payload.origin !== 'catalog' || payload.event !== story.event || payload.name !== story.name ||
        JSON.stringify(['canonical', payload.id]) !== witness) throw Error('Mismatched story ' + witness);
    if (!row.attested) throw Error('Unattested story ' + witness);
    const moments = passages(payload, selection);
    if (!payload.pages && !row.book) throw Error('Missing source ' + payload.report);
    const hadith = payload.pages ? undefined : checkedRoute(payload, row.edge, JSON.parse(row.book!));
    return { ...payload, hash, witness, moments, hadith };
  }

  async function reports(stories: StoryHeader[]) {
    const selections = stories.flatMap(story => story.selections.map(selection => ({ story, selection })));
    const opened = new Map<string, ReturnType<typeof open>>();
    for (let start = 0; start < selections.length; start += 40) {
      const group = selections.slice(start, start + 40);
      const refs = group.map(({ story, selection }) => [story.event, selection.witness]);
      const rows = await db.getAllAsync<SourceRow>(`
        SELECT w.id AS witness, w.record,
          EXISTS (SELECT 1 FROM citation c WHERE c.subject = json_extract(j.value, '$[0]') AND c.ref = w.id) AS attested,
          r.id AS edge, b.record AS book
        FROM json_each(?) j
        JOIN source_record w ON w.id = json_extract(j.value, '$[1]')
        LEFT JOIN relation r ON r.source = json_extract(j.value, '$[0]') AND r.kind = 'TOLD_IN'
          AND r.target = json_extract(w.record, '$.witness.payload.report')
        LEFT JOIN source_record b ON b.id = json_array('canonical', r.target)`, JSON.stringify(refs));
      const indexed = new Map(rows.map(row => [row.witness, row]));
      for (const { story, selection } of group) {
        opened.set(selection.witness, open(story, selection, indexed.get(selection.witness)));
      }
    }
    return opened;
  }

  async function read(stories: StoryHeader[]) {
    const opened = await reports(stories);
    return stories.map(story => ({ ...story, reports: story.selections.map(s => opened.get(s.witness)!) }));
  }

  async function all() {
    return read(await list());
  }

  async function byId(event: string) {
    const story = await index(event);
    if (!story) return;
    return (await read([story]))[0];
  }

  async function moment(event: string, id: string) {
    const story = await index(event);
    const selection = story?.selections.find(r => r.moments.some(m => m.id === id));
    if (!story || !selection) return;
    const report = (await reports([{ ...story, selections: [selection] }])).get(selection.witness)!;
    return { report, moment: report.moments.find(m => m.id === id)! };
  }

  async function search(query: string) {
    return (await list()).filter(story => storyMatch(story.event, story.search, query)).map(story => {
      const first = story.selections[0];
      const match = first.moments.find(m => holdsTerms(m.title, query));
      return { event: story.event, witness: first.witness, moment: match?.id };
    });
  }

  return { list, all, byId, roleSource, story: (slug: string) => byId(JSON.stringify(['EVENT', slug])), moment, search };
}

type StoryHeader = ReturnType<typeof header>;
export type GraphStory = NonNullable<Awaited<ReturnType<ReturnType<typeof graphStories>['byId']>>>;
