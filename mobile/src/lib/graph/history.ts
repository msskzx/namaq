import { savedBookText } from '../../../../shared/bookText';
import type { ChoiceQuestion } from '../../../../shared/quiz/choiceKinds';
import { installSira } from '../../../../shared/quiz/sira';
import { KIND_NAMES, type AppBattle, type AppCite, type AppCited, type AppPersonLink } from '../../../../shared/battles/battle';
import { placeQuote } from '../../../../shared/battles/places';
import { installQuotes } from '../../../../shared/hadith/siyarQuoteText';
import { installHistory, type History } from '../../../../shared/history';
import type { AppLife, AppLifeEntry } from '../../../../shared/events/life';
import { citationKey, PERSON_AT, type PersonAt, type PlaceTies } from '../../../../shared/placeTies';
import type { GraphDb } from './db';
import { graphEvents, placeSources, type GraphEvent } from './events';
import { graphStories } from './stories';
import { anchored, historyCites, siyar } from './historyCites';
import { storyView } from './historyStories';

type Sources = Awaited<ReturnType<typeof historyCites>>;
const slug = (id: string): string => JSON.parse(id)[1];

function stated<T extends string | number>(event: GraphEvent, predicate: string, role: string, sources: Sources): AppCited<T> | undefined {
  const readings = event.facts.filter(f => f.predicate === predicate && f.role === role)
    .flatMap(f => f.evidence.map(ref => ({ value: f.value, ref })));
  const first = readings.find(r => !sources.disputed(r.ref));
  if (!first) return;
  const alternatives = readings.filter(r => sources.disputed(r.ref) || r.value !== first.value).map(r => r.ref);
  const covered = new Set<string>();
  const summaries = (event.summaries ?? []).flatMap(({ text, refs }) => {
    const selected = refs.filter(ref => alternatives.includes(ref));
    if (!selected.length || selected.length !== refs.length) return [];
    for (const ref of selected) covered.add(ref);
    return [{ text, refs: sources.refs(selected) }];
  });
  const others = summaries.concat(alternatives.filter(ref => !covered.has(ref)).map(ref => {
    const refs = sources.refs([ref]);
    return { text: refs.map(r => r.text).join(' '), refs };
  }));
  const refs = sources.refs(readings.filter(r => !sources.disputed(r.ref) && r.value === first.value).map(r => r.ref));
  if (!refs.length) throw Error('Missing event source ' + event.id + ' ' + predicate + ' ' + role);
  return { value: first.value as T, refs, ...(others.length && { others }) };
}

function date(event: GraphEvent, sources: Sources): AppLifeEntry['year'] {
  const year = stated<number | string>(event, 'EVENT_DATE', 'year', sources);
  if (year && typeof year.value === 'number') return { ...year, value: year.value };
  const { heading } = event;
  if (heading) return { value: heading.value, refs: heading.sources.map(({ quote }) => anchored({ anchor: heading.anchor, quote: quote! })) };
  if (event.context) return { contextual: true, value: event.context.year, refs: event.context.sources.map(anchored) };
}

function battleView(event: GraphEvent, sources: Sources, places: History['places'], person: (slug: string) => AppPersonLink,
  year?: AppCited<number>): AppBattle {
  const { grouping, pin, pinEdge, pinRefs = [] } = event;
  const kind = stated<string>(event, 'TYPE', 'expedition', sources) ?? (grouping && { value: grouping.value, refs: grouping.sources.map(anchored) });
  const site = pin && places[slug(pin)];
  const tie = event.links.find(r => r.id === pinEdge && r.source === event.id && r.target === pin && r.kind === 'HAPPENED_AT');
  if (pin && !site || pinEdge && !tie || tie && !pinRefs.length || pinRefs.some(ref => !tie?.evidence.includes(ref))) {
    throw Error('Detached map pin ' + event.id);
  }
  const people = event.roster.map(row => ({ ...row, link: {
    ...person(slug(row.person)), ...(row.disputed && { disputed: true as const }),
  } })).sort((a, b) => a.link.name.localeCompare(b.link.name, 'ar'));
  const present = (side: string | null) => people.filter(p => !p.killed && p.side === side).map(p => p.link);
  const sides = [...new Set(people.flatMap(p => !p.killed && p.side ? [p.side] : []))]
    .map(side => ({ beside: person(slug(side)), present: present(side) })).sort((a, b) => a.beside.name.localeCompare(b.beside.name, 'ar'));
  const count = (measure: 'COUNT' | 'KILLED_COUNT', side: 'muslims' | 'others') => stated<number>(event, measure, side, sources);
  return {
    slug: slug(event.id), name: event.label, year, kind: kind && { ...kind, value: KIND_NAMES[kind.value] },
    place: site ? { ...site, quote: placeQuote(site.refs), tied: !!tie, refs: [...sources.refs(pinRefs), ...site.refs] } : undefined,
    counts: { muslims: count('COUNT', 'muslims'), others: count('COUNT', 'others'), muslimsKilled: count('KILLED_COUNT', 'muslims'), othersKilled: count('KILLED_COUNT', 'others') },
    martyrs: people.filter(p => p.killed).map(p => p.link), present: present(null), ...(sides.length && { sides }),
    moments: event.moments.map(m => {
      const pages = [...m.chain, ...m.quote, ...m.grading];
      const words = (parts: typeof pages) => parts.map(p => p.text).join(' ');
      return { title: m.title, people: m.people.map(id => person(slug(id))), isnad: words(m.chain) || undefined,
        quote: words(m.quote), grading: words(m.grading), url: pages[0].url,
        cite: siyar(m.volume, pages[0].page, '', pages[pages.length - 1].page).cite };
    }),
  };
}

function lifeOf(events: GraphEvent[], stories: History['stories'], sources: Sources): AppLife {
  const life: AppLife = {};
  const narrative = new Map(stories.map(s => [s.slug, s]));
  for (const event of events) {
    const kind = event.category;
    const id = slug(event.id);
    const story = narrative.get(id);
    const placement = story?.when?.pages[0];
    const year = date(event, sources) ?? (typeof placement === 'number' && { value: placement, refs: story!.when!.refs });
    if (!year && !story) continue;
    const attendees = new Map(event.roster.map(p => [p.person, p]));
    const people = new Map<string, AppCite[]>();
    for (const edge of event.links) {
      if (kind === 'battle' ? !attendees.get(edge.source)?.edges.includes(edge.id) : edge.kind !== 'INVOLVED_IN') continue;
      const person = slug(edge.source);
      const refs = people.get(person) ?? [];
      for (const ref of sources.refs(edge.evidence)) {
        if (!refs.some(r => citationKey(r) === citationKey(ref))) refs.push(ref);
      }
      people.set(person, refs);
    }
    for (const [person, refs] of people) {
      if (!refs.length) throw Error('Missing life source ' + person + ' ' + id);
      const member = kind === 'battle' ? attendees.get(JSON.stringify(['PERSON', person])) : undefined;
      (life[person] ??= []).push({
        slug: id, name: event.label, kind, refs, ...(year && { year }), ...(!year && placement === 'before' && { before: true }),
        ...(member && { role: member.killed ? 'استشهد فيها' : 'شهدها', ...(member.disputed && { disputed: true as const }) }),
      });
    }
  }
  const rank = (entry: AppLife[string][number]) => entry.year?.value ?? (entry.before ? 0 : Infinity);
  for (const entries of Object.values(life)) entries.sort((a, b) => rank(a) - rank(b));
  return life;
}

const isTie = ({ kind }: { kind: string }) => kind === 'REVEALED_AT' || kind === 'REVEALED_DURING' || kind in PERSON_AT;
const isInside = ({ kind }: { kind: string }) => kind === 'PART_OF';

function tiesOf(edges: GraphEvent['links'], events: Map<string, GraphEvent>, sources: Sources): Omit<PlaceTies, 'within'> {
  const ayat: PlaceTies['ayat'] = [];
  const people: PlaceTies['people'] = [];
  for (const { kind, source, target, evidence } of edges) {
    const refs = sources.refs(evidence);
    if (!refs.length) throw Error('Missing place tie source ' + source + ' ' + target);
    const disputed = evidence.some(sources.disputed);
    if (kind === 'REVEALED_AT') ayat.push({ ayah: slug(source), place: slug(target), refs, ...(disputed && { disputed }) });
    else if (kind === 'REVEALED_DURING') {
      const { label, category } = events.get(target)!;
      ayat.push({ ayah: slug(source), event: { slug: slug(target), name: label, kind: category }, refs, ...(disputed && { disputed }) });
    }
    else people.push({ person: slug(source), place: slug(target), kind: kind as PersonAt, disputed, refs });
  }
  return { ayat, people };
}

export async function readHistory(db: GraphDb): Promise<History> {
  const events = graphEvents(db);
  const narratives = graphStories(db);
  const names = await events.names();
  function person(slug: string) {
    const identity = names.get(JSON.stringify(['PERSON', slug]));
    if (!identity) throw Error('Missing history name ' + slug);
    return { slug, ...identity };
  }
  const { events: records, places: locations } = await events.all();
  const refs = new Set<string>();
  for (const event of records) {
    for (const fact of event.facts) for (const ref of fact.evidence) refs.add(ref);
    for (const edge of event.links) {
      if (edge.kind === 'HAPPENED_AT' || edge.kind === 'INVOLVED_IN' || event.roster.some(p => p.edges.includes(edge.id))) {
        for (const ref of edge.evidence) refs.add(ref);
      }
    }
  }
  const ties = [...new Map([...records, ...locations].flatMap(each => each.links).filter(isTie).map(edge => [edge.id, edge])).values()];
  const within = locations.flatMap(({ id, links }) => links.filter(isInside).flatMap(({ source, target }) => source === id ? [{ place: slug(source), outer: slug(target) }] : []));
  for (const edge of ties) for (const ref of edge.evidence) refs.add(ref);
  const mapped = [];
  for (const place of locations) {
    const { id } = place;
    const get = (predicate: string, role: string | null = null) => place.facts.find(f => f.predicate === predicate && f.role === role)?.value;
    const name = get('NAME', 'full'), lon = get('LONGITUDE'), lat = get('LATITUDE');
    if (typeof name !== 'string') continue;
    const own = placeSources(place);
    for (const ref of own) refs.add(ref);
    const variants = place.facts.filter(f => f.predicate === 'NAME' && f.role === 'variant');
    mapped.push({ id, name, variants, at: typeof lon === 'number' && typeof lat === 'number' ? [lon, lat] as [number, number] : undefined, refs: own });
  }
  const selected = await narratives.all();
  const reports = new Map(selected.flatMap(s => s.reports.map(r => [r.id, r] as const)));
  const sources = await historyCites(db, refs, reports);
  const places: History['places'] = {};
  const unpinned: History['unpinned'] = {};
  for (const { id, name, variants, at, refs } of mapped) {
    const aliases = variants.flatMap(({ value, evidence }) => typeof value === 'string' && evidence.some(ref => !sources.disputed(ref)) ? [value] : []);
    const place = { name, refs: sources.refs(refs), ...(aliases.length && { aliases }) };
    if (at) places[slug(id)] = { ...place, at };
    else unpinned[slug(id)] = place;
  }
  const battles = records.filter(e => e.category === 'battle').map(e => battleView(e, sources, places, person, date(e, sources)))
    .sort((a, b) => (a.year?.value ?? Infinity) - (b.year?.value ?? Infinity) || a.name.localeCompare(b.name, 'ar'));
  const byId = new Map(records.map(e => [e.id, e]));
  const years = (event: string) => sources.refs(byId.get(event)!.years.map(y => y.ref));
  const stories = selected.map(story => storyView(story, byId.get(story.event)!, person, years));
  return { battles, stories, places, unpinned, placeTies: { ...tiesOf(ties, byId, sources), within }, life: lifeOf(records, stories, sources) };
}

export async function loadHistory(db: GraphDb) {
  const views = await readHistory(db);
  const selected = await db.getAllAsync<{ record: string }>('SELECT record FROM history_quiz ORDER BY rowid');
  installSira(selected.map(row => JSON.parse(row.record, savedBookText) as ChoiceQuestion));
  const quotes = await db.getAllAsync<{ page: string; passages: string }>('SELECT page, passages FROM siyar_quote');
  installQuotes(Object.fromEntries(quotes.map(row => [row.page, JSON.parse(row.passages)])));
  installHistory(views);
}
