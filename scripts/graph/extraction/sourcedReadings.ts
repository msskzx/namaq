import { existsSync, readFileSync } from 'node:fs';
import { z } from 'zod';
import places from '../../../data/graph/readings/place-excerpts.json';
import { bookPagesOf, pageOfSpot } from '../../../shared/bookReader';
import { graphGlossary } from '../../../shared/graphGlossary';
import { headedEntries, type ItqanBookData } from '../../../shared/readerBooks';
import { surahName } from '../../../shared/quran/surahNames';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Entity, Relation, Some } from '../../../src/lib/knowledge/types';
import { readYearHeading } from '../../../src/lib/model/dateReader';
import { canonical, digest, ordered, type Graph } from '../assembly/records';
import { verifiedPassages } from './eventReadings';

const text = z.string().min(1);
const slug = text.regex(/^[a-z0-9-]+$/);
const pins = z.record(text, text.regex(/^[a-f0-9]{64}$/));
const person = z.union([z.tuple([slug, text]), z.tuple([slug, text, text])]);
const actorSchema = z.strictObject({
  kind: z.enum(['PERSON', 'GROUP']), scope: z.enum(['event', 'shared']), key: slug, wording: text,
});
const common = {
  anchor: text, basis: text, context: z.array(text).optional(), alternative: slug.optional(),
  holder: text.optional(), route: text.optional(),
};
const event = { ...common, event: slug, name: text };
const siyar = z.union([
  z.strictObject({
    ...common, kind: z.enum(['PACT_BROTHER', 'KIN_OF', 'PATERNAL_COUSIN', 'NURSED', 'MILK_SIBLING_OF',
      'ALLIED_WITH', 'MAWLA_OF', 'CALLED_TO_ISLAM']),
    from: person, to: person, cue: text.optional(),
    response: z.strictObject({ stance: z.enum(['doubt', 'denial']), holder: text, anchor: text, wording: text }).optional(),
  }),
  z.strictObject({
    ...event, kind: z.literal('ACTION'), actions: z.array(z.union([
      z.strictObject({ kind: z.enum(['SENT', 'COMMANDED']), occurrence: slug, from: actorSchema, to: actorSchema }),
      z.strictObject({ kind: z.literal('PARTICIPATED_IN'), occurrence: slug, from: actorSchema }),
    ])).min(1),
  }),
  z.strictObject({ ...event, kind: z.enum(['DURATION', 'EVENT_DATE', 'CAUSE', 'OUTCOME']), wording: text }),
  z.strictObject({ ...event, kind: z.literal('EVENT_DATE'), heading: text, calendar: z.literal('AH'), attribution: text }),
  z.strictObject({ ...event, kind: z.literal('BEFORE'), earlier: z.array(slug).min(1) }),
  z.strictObject({ ...event, kind: z.literal('BEFORE'), later: slug, interval: text.optional() }),
  z.strictObject({ ...event, kind: z.enum(['CAUSED', 'BEFORE']), to: slug, target: text }),
  z.strictObject({ ...event, kind: z.enum(['description', 'purpose']) }),
]);
const address = { entry: z.number().int().nonnegative(), alternative: slug, basis: text };
const surah = {
  ...address, surah: z.number().int().min(1).max(114), heading: text,
  holder: text.optional(), transmitter: text.optional(),
};
const part = z.tuple([slug, text]);
const itqan = z.union([
  z.strictObject({
    ...surah, kind: z.literal('REVEALED_AT'),
    extent: z.enum(['twice', 'halves']),
    parts: z.array(part).length(2),
  }),
  z.strictObject({ ...surah, kind: z.literal('MAKKI_MADANI'), wording: text }),
  z.strictObject({ ...address, kind: z.literal('NAME'), name: text, place: slug, context: text }),
]);
const inputSchema = z.strictObject({
  siyar: z.strictObject({ pins, eventNames: z.record(slug, z.array(text).min(1)), readings: z.array(siyar).min(1) }),
  itqan: z.strictObject({
    edition: z.strictObject({ book: z.number().int(), sha: text }), pins, readings: z.array(itqan).min(1),
  }),
});

type Reading = z.infer<typeof siyar> | z.infer<typeof itqan>;
type Span = { anchor: string; passage: string; start: number; end: number; hash: string };
export type ReadingEvidence = {
  id: string; source: string; spans: Span[]; reading: Reading;
  edition?: ItqanBookData['source']; status?: 'DISPUTED';
};

function locate(passage: string, phrase: string) {
  const start = passage.indexOf(phrase);
  if (start < 0 || start !== passage.lastIndexOf(phrase)) throw Error('Missing or ambiguous reading ' + phrase);
  return { start, end: start + phrase.length };
}

function letters(value: string) {
  return value.normalize('NFD').replace(/\p{M}/gu, '');
}

function bind(input: z.infer<typeof inputSchema>) {
  const { source, paragraphs } = verifiedPassages(Object.entries(input.siyar.pins).map(([anchor, hash]) => ({ anchor, hash })));
  const byAnchor = new Map(paragraphs.map(p => [p.anchor, p.passage]));
  const book: ItqanBookData = JSON.parse(readFileSync('data/books/itqan.json', 'utf8'));
  if (canonical(input.itqan.edition) !== canonical(book.source)) throw Error('Itqan edition changed');
  const entries = headedEntries(book);
  const pages = bookPagesOf(entries, book.breaks);
  return (reading: Reading): ReadingEvidence => {
    const status = reading.alternative || ('response' in reading && reading.response) ? { status: 'DISPUTED' as const } : {};
    if ('entry' in reading) {
      const { entry, basis } = reading;
      const passage = entries[entry]?.text;
      const hash = input.itqan.pins[entry];
      if (!passage || digest(passage) !== hash) throw Error('Invalid Itqan entry ' + entry);
      const { start, end } = locate(passage, basis);
      const spans: Span[] = [];
      for (let i = pageOfSpot(pages, { entry, at: start }); i <= pageOfSpot(pages, { entry, at: end - 1 }); i++) {
        const { part, page, slices } = pages[i];
        const slice = slices.find(s => s.entry === entry)!;
        const from = Math.max(start, slice.from);
        const to = Math.min(end, slice.to);
        spans.push({ anchor: part + '/' + page, passage: passage.slice(from, to), start: from, end: to, hash });
      }
      if ('surah' in reading) {
        const heading = passage.lastIndexOf(reading.heading, start);
        if (heading < 0 || !letters(reading.heading).includes(letters(surahName(reading.surah))) ||
            /سُورَةُ [\p{L}\p{M} ]+:/u.test(passage.slice(heading + reading.heading.length, start))) throw Error('Wrong surah heading');
        for (const word of [reading.holder, reading.transmitter]) if (word) locate(basis, word);
      } else {
        const context = locate(passage, reading.context);
        if (context.start > start || !reading.context.includes(reading.name)) throw Error('Missing printed name');
        if (context.start !== start) {
          const { part, page } = pages[pageOfSpot(pages, { entry, at: context.start })];
          spans.push({ anchor: part + '/' + page, passage: reading.context, ...context, hash });
        }
      }
      const id = keyOf('SOURCED_READING', 'itqan', String(entry), String(start));
      return { id, source: 'itqan', edition: book.source, reading, spans, ...status };
    }
    const spans: Span[] = [];
    function span(anchor: string, wording?: string) {
      const passage = byAnchor.get(anchor);
      if (!passage) throw Error('Missing pinned anchor ' + anchor);
      const range = wording ? locate(passage, wording) : { start: 0, end: passage.length };
      spans.push({ anchor, passage, ...range, hash: input.siyar.pins[anchor] });
    }
    span(reading.anchor, reading.basis);
    for (const anchor of reading.context ?? []) span(anchor);
    if ('heading' in reading) {
      span(reading.heading);
      if (!reading.basis.startsWith('وفيها') || !spans.at(-1)!.passage.includes('من الهجرة') ||
          !reading.context?.some(a => byAnchor.get(a)?.includes(reading.attribution))) throw Error('Missing date context');
    }
    if ('from' in reading) {
      for (const [, phrase, anchor = reading.anchor] of [reading.from, reading.to]) span(anchor, phrase);
      if (reading.response) {
        const { anchor, wording, holder } = reading.response;
        if (holder !== 'الذهبي' && !letters(wording).includes(letters(holder))) throw Error('Unbound critic ' + holder);
        span(anchor, wording);
      }
    }
    const context = spans.filter(s => !('response' in reading && reading.response && s.anchor !== reading.anchor &&
      s.anchor === reading.response.anchor)).map(s => letters(s.passage)).join('\n');
    for (const word of [reading.holder, reading.route, ...('name' in reading ? reading.name.split(' … ') :
      [reading.cue])]) {
      if (word && word !== 'الذهبي' && !context.includes(letters(word))) throw Error('Unbound reading context ' + word);
    }
    if ('event' in reading) {
      const names = input.siyar.eventNames;
      if (!names[reading.event]?.includes(reading.name)) throw Error('Unbound event ' + reading.event);
      const targets = 'earlier' in reading ? reading.earlier : 'later' in reading ? [reading.later] :
        'to' in reading ? [reading.to] : [];
      for (const target of targets) {
        if (!names[target]?.some(name => 'target' in reading ? name === reading.target : reading.basis.includes(name))) {
          throw Error('Unbound event target ' + target);
        }
      }
    }
    const id = keyOf('SOURCED_READING', source, reading.anchor, String(spans[0].start), reading.kind,
      ...('from' in reading ? [reading.from[0], reading.to[0]] : []));
    return { id, source, reading, spans, ...status };
  };
}

function add(refs: Some<string>, ref: string): Some<string> {
  return refs.includes(ref) ? refs : [refs[0], ...refs.slice(1), ref];
}

export function sourcedReadings(input: unknown = JSON.parse(readFileSync('data/graph/readings/sourced-readings.json', 'utf8'))): Graph {
  const data = inputSchema.parse(input);
  const evidence = bind(data);
  const entities = new Map<string, Entity>();
  const relations = new Map<string, Relation>();
  const witnesses: NonNullable<Graph['witnesses']> = [];
  for (const row of [...data.siyar.readings, ...data.itqan.readings]) {
    const payload = evidence(row);
    const ref = keyOf('canonical', payload.id);
    witnesses.push({ id: ref, hash: digest(canonical(payload)), payload });
    function attest(kind: string, key: string, scope?: string) {
      if (!scope && key.startsWith('local-')) scope = payload.source;
      if (!scope && kind !== 'SURAH') {
        const files = kind === 'PERSON' ? ['people/' + key + '.json'] : kind === 'PLACE' ? ['places/' + key + '.ts'] :
          kind === 'EVENT' ? ['events/' + key + '.ts', 'battles/' + key + '.ts'] : [];
        if (!files.some(file => existsSync('data/entities/' + file))) throw Error('Unknown shared identity ' + key);
      }
      const id = scope ? keyOf(kind, 'local', scope, key) : keyOf(kind, key);
      const entity = entities.get(id);
      if (entity) entity.attestations = add(entity.attestations, ref);
      else entities.set(id, { id, kind, attestations: [ref], facts: [] });
      return id;
    }
    function fact(owner: string, predicate: keyof typeof graphGlossary.facts, value: string | number) {
      const entity = entities.get(owner)!;
      const kinds: readonly string[] = graphGlossary.facts[predicate].from;
      if (!kinds.includes(entity.kind)) throw Error('Invalid fact owner ' + predicate);
      if (typeof value === 'string' && row.kind !== 'NAME' && !row.basis.includes(value)) throw Error('Missing value ' + value);
      entity.facts.push({ id: keyOf('fact', owner, predicate, ref), predicate, value, evidence: [ref] });
    }
    function edge(kind: keyof typeof graphGlossary.relations, from: string, to: string, occurrence: string,
      qualifier?: [string, string]) {
      const rule: { from: readonly string[]; to: readonly string[] } = graphGlossary.relations[kind];
      if (from === to || !rule.from.includes(entities.get(from)!.kind) || !rule.to.includes(entities.get(to)!.kind))
        throw Error('Invalid reading endpoints ' + kind);
      const id = keyOf('edge', 'sourced', kind, occurrence);
      const prior = relations.get(id);
      if (prior && (prior.from !== from || prior.to !== to || prior.evidence.includes(ref))) throw Error('Conflicting occurrence ' + id);
      const evidence: Some<string> = prior ? add(prior.evidence, ref) : [ref];
      const qualifiers = qualifier ? [{ id: keyOf('fact', id, qualifier[0]), predicate: qualifier[0], value: qualifier[1], evidence }] : [];
      relations.set(id, { id, kind, from, to, evidence, qualifiers });
    }
    function placeId(place: string, phrase: string) {
      if (!place.startsWith('local-')) {
        const label = places.find(p => p.slug === place)?.name;
        if (!label || !letters(phrase).includes(letters(label))) throw Error('Unbound place ' + place);
      }
      return attest('PLACE', place);
    }
    if (row.kind === 'NAME') {
      fact(placeId(row.place, row.basis), row.kind, row.name);
    } else if (row.kind === 'MAKKI_MADANI') {
      fact(attest('SURAH', String(row.surah)), row.kind, row.wording);
    } else if (row.kind === 'REVEALED_AT') {
      const subject = attest('SURAH', String(row.surah));
      for (const [place, phrase] of row.parts) {
        locate(row.basis, phrase);
        const cue = row.extent === 'halves' ? 'نصفها' : 'مرة';
        if (!letters(phrase).includes(cue)) throw Error('Unbound extent ' + row.extent);
        edge(row.kind, subject, placeId(place, phrase), keyOf(ref, place));
      }
    } else if ('from' in row) {
      const from = attest('PERSON', row.from[0]);
      const to = attest('PERSON', row.to[0]);
      edge(row.kind, from, to, keyOf(from, to));
    } else {
      const event = attest('EVENT', row.event);
      if (row.kind === 'ACTION') {
        const endpoint = (actor: z.infer<typeof actorSchema>) => {
          if (!row.basis.includes(actor.wording)) throw Error('Missing actor ' + actor.wording);
          return attest(actor.kind, actor.key, actor.scope === 'event' ? event : undefined);
        };
        for (const action of row.actions) {
          const occurrence = keyOf(event, action.occurrence);
          if (action.kind === 'PARTICIPATED_IN') edge(action.kind, endpoint(action.from), event, occurrence);
          else edge(action.kind, endpoint(action.from), endpoint(action.to), occurrence, ['context', event]);
        }
      } else if ('heading' in row) {
        const year = readYearHeading(payload.spans.at(-1)!.passage);
        if (year === undefined) throw Error('Unknown year heading');
        fact(event, row.kind, year);
      } else if ('wording' in row) fact(event, row.kind, row.wording);
      else if ('earlier' in row) {
        for (const earlier of row.earlier) edge(row.kind, attest('EVENT', earlier), event, keyOf(ref, earlier));
      } else if ('later' in row) {
        if (row.interval && !row.basis.includes(row.interval)) throw Error('Missing interval');
        edge(row.kind, event, attest('EVENT', row.later), ref, row.interval ? ['DURATION', row.interval] : undefined);
      } else if ('to' in row) {
        if (!row.basis.includes(row.target)) throw Error('Missing target ' + row.target);
        edge(row.kind, event, attest('EVENT', row.to), ref);
      }
    }
  }
  return ordered({ schema: 1, projection: 'integrated', target: 'research',
    entities: [...entities.values()], relations: [...relations.values()], witnesses, evidence: [] });
}
