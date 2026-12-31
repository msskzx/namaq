import { citesOf, heldQuotes } from '../../shared/siyarCites';
import { siyarPage } from '../books/buildSiyarCites';
import { readHistory } from '../../mobile/src/lib/graph/history';
import { nodeGraphDb } from '../graph/nodeGraphDb';
import historyPassages from '../../data/graph/readings/history-passages.json';
import { LANDS } from '../../shared/battles/lands';
import { siyarUrl } from '../../shared/siyarPages';
import type { DatabaseSync } from 'node:sqlite';
import { bukhariPlaces } from '../../shared/battles/roster';
import { loadIdentities } from '../../src/lib/catalog/identity';
import { loadCatalog } from '../../src/lib/catalog/loadCatalog';
import type { Provenance } from '../../src/lib/catalog/types';
import { cutsWord } from '../../src/lib/model/span';
import { keyOf } from '../../src/lib/knowledge/evidence';
import { verifiedPassages } from '../graph/extraction/eventReadings';
import type { readerSelection } from '../graph/assembly/readerSelection';
import type { Graph } from '../graph/assembly/records';

type Selection = { passages: { anchor: string; hash: string }[]; start?: number; end?: number };

const selections = new Map<string, Selection[]>(Object.entries(historyPassages));

export function authoredSources(keys: Provenance) {
  if (typeof keys === 'string') return [];
  return keys.flatMap(key => {
    const citations = selections.get(key);
    if (!citations?.length) throw Error('Missing history presentation source ' + key);
    return citations.map(({ passages, start = 0, end }) => {
      const { source, paragraphs } = verifiedPassages(passages);
      const anchor = paragraphs[0].anchor;
      const [volume, page] = anchor.split('-')[0].split('/').map(Number);
      const [lastVolume, endPage] = paragraphs.at(-1)!.anchor.split('-')[0].split('/').map(Number);
      if (volume !== lastVolume || endPage < page) throw Error('Invalid history range ' + key);
      const text = paragraphs.map(p => p.passage).join(' ');
      const quote = text.slice(start, end);
      if (!quote.trim() || start < 0 || (end ?? text.length) > text.length || cutsWord(text, start, end)) {
        throw Error('Invalid history selection ' + key);
      }
      return { key, anchor, ...(endPage !== page && { endPage }), quote, book: source, url: siyarUrl(volume, page) };
    });
  });
}

function rosterNames(db: DatabaseSync, graph: Graph) {
  const chapter = graph.chapters?.filter(c => c.book === 'bukhari').flatMap(c => c.said)
    .find(text => text.includes('حُرُوفِ الْمُعْجَمِ') && text.includes('بِلَالُ بْنُ رَبَاحٍ'));
  if (!chapter) throw Error('Missing Bukhari roster chapter');
  const identities = loadIdentities();
  const fullNames = db.prepare("SELECT value FROM fact WHERE subject=? AND predicate='NAME' AND role='full'");
  const people = db.prepare("SELECT id, biography FROM entity LEFT JOIN app_biography ON person=id WHERE kind='PERSON'").all().flatMap(row => {
    const slug = JSON.parse(String(row.id))[1];
    const label = identities.get(slug)?.name;
    const facts = label ? [] : fullNames.all(String(row.id));
    if (!label && facts.length !== 1) throw Error('Ambiguous history name ' + slug);
    const name: string = label ?? JSON.parse(String(facts[0].value));
    const profile = row.biography && JSON.parse(String(row.biography));
    return [{ slug, name, profile }];
  });
  const positions = bukhariPlaces(chapter, people.map(({ slug, name, profile }) => ({
    slug, name: profile?.name ?? name.split(' بن ').slice(0, 2).join(' بن '), nasab: profile?.nasab,
  })));
  const insert = db.prepare('INSERT INTO history_name VALUES (?,?,?)');
  for (const { slug, name } of people) insert.run(keyOf('PERSON', slug), name, JSON.stringify(positions[slug]) ?? null);
}

export async function writeHistory(db: DatabaseSync, graph: Graph, selection: ReturnType<typeof readerSelection>) {
  const catalog = await loadCatalog();
  const { reader } = selection.history;
  const stories = new Map(selection.stories.reader.stories.map(s => [s.event, s]));
  const storyPlaces = new Map(graph.stories?.map(s => [s.event, s.place]));
  const reports = new Map(graph.witnesses?.flatMap(({ id, payload }) =>
    'origin' in payload && payload.origin === 'catalog' ? [[id, payload] as const] : []));
  db.exec(`
    CREATE TABLE history_quiz(id TEXT PRIMARY KEY, record TEXT NOT NULL CHECK(json_valid(record))) STRICT;
    CREATE TABLE history_name(person TEXT PRIMARY KEY REFERENCES entity, name TEXT NOT NULL, bukhari TEXT) STRICT;
    CREATE TABLE history_event(event TEXT PRIMARY KEY REFERENCES entity, label TEXT NOT NULL, category TEXT NOT NULL,
      pin TEXT REFERENCES entity, pin_edge TEXT REFERENCES relation, presentation TEXT NOT NULL CHECK(json_valid(presentation))) STRICT;
    CREATE TABLE history_mention(person TEXT NOT NULL REFERENCES entity, event TEXT NOT NULL REFERENCES history_event,
      witness TEXT NOT NULL REFERENCES evidence, moment TEXT NOT NULL, PRIMARY KEY(person,event,moment)) STRICT;
  `);
  const question = db.prepare('INSERT INTO history_quiz VALUES (?,?)');
  for (const q of selection.quiz) {
    if (!q.sources?.length || !q.choices.some(c => c.value === q.correctAnswer)) throw Error('Invalid history question ' + q.key);
    question.run(q.key, JSON.stringify(q));
  }
  rosterNames(db, graph);
  const insert = db.prepare('INSERT INTO history_event VALUES (?,?,?,?,?,?)');
  const mention = db.prepare('INSERT INTO history_mention VALUES (?,?,?,?)');
  const pins = Map.groupBy(reader.battlePlaces, p => p.event);
  for (const item of [...catalog.events, ...catalog.battles]) {
    const event = keyOf('EVENT', item.slug);
    const facts = selection.events.events.get(event);
    if (!facts) continue;
    const story = stories.get(event);
    const battle = item.kind === 'BATTLE' ? item : undefined;
    const matches = pins.get(event) ?? [];
    if (matches.length > 1) throw Error('Ambiguous map pin ' + event);
    const pin = matches[0]?.place ?? (battle?.place ? keyOf('PLACE', battle.place.value) : null);
    const engagement = battle?.fields?.engagement;
    const grouping = engagement && !facts.some(f => f.predicate === 'TYPE' && f.role === 'expedition')
      ? { value: engagement.value, sources: authoredSources(engagement.claims) } : undefined;
    const heading = reader.passages.get(event);
    const date = item.fields?.hijriYear;
    const context = !heading && !reader.yearAccounts.has(event) && date && typeof date.claims !== 'string'
      ? { year: date.value, sources: authoredSources(date.claims) } : undefined;
    const place = storyPlaces.get(event);
    const placeQuote = place && verifiedPassages([place]).paragraphs[0].passage;
    const order = item.kind === 'EVENT' && story ? item.people.map(p => keyOf('PERSON', p.person)) : undefined;
    const summaries = item.readings?.map(({ text, of }) => ({ text, refs: of.map(id => keyOf('assertion', ...id.split('#'))) }));
    insert.run(event, item.name, battle ? 'battle' : story ? 'story' : 'event', pin, matches[0]?.edge ?? null,
      JSON.stringify({ grouping, heading, context, order, placeQuote, summaries, pinRefs: matches[0]?.refs }));
    for (const report of story?.reports ?? []) {
      const source = reports.get(report.witness);
      if (!source || source.event !== event) throw Error('Missing story mention source ' + report.witness);
      report.moments.forEach(({ id }, index) => {
        for (const slug of new Set(source.moments[index].people)) {
          mention.run(keyOf('PERSON', slug), event, report.witness, id);
        }
      });
    }
  }
  const history = await readHistory(nodeGraphDb(db));
  db.exec('CREATE TABLE siyar_quote (page TEXT PRIMARY KEY, passages TEXT NOT NULL CHECK(json_valid(passages)))');
  const save = db.prepare('INSERT INTO siyar_quote VALUES (?, ?)');
  const quotes = heldQuotes(citesOf([history, LANDS]), siyarPage);
  for (const [page, passages] of Object.entries(quotes)) save.run(page, JSON.stringify(passages));
  return { history, quotes };
}
