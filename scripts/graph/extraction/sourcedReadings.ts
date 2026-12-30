import { existsSync, readFileSync } from 'node:fs';
import { graphGlossary } from '../../../shared/graphGlossary';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Entity, Relation, Some } from '../../../src/lib/knowledge/types';
import { readYearHeading } from '../../../src/lib/model/dateReader';
import { canonical, digest, ordered, type Graph } from '../assembly/records';
import { readingEvidence } from './sourcedReadingsEvidence';
import type { Actor, ReadingEvidence } from './sourcedReadingsSchema';

export type { ReadingEvidence } from './sourcedReadingsSchema';

function add(refs: Some<string>, ref: string): Some<string> {
  return refs.includes(ref) ? refs : [refs[0], ...refs.slice(1), ref];
}

export function sourcedReadings(input: unknown = JSON.parse(readFileSync('data/graph/readings/sourced-readings.json', 'utf8'))): Graph {
  const entities = new Map<string, Entity>();
  const relations = new Map<string, Relation>();
  const witnesses: NonNullable<Graph['witnesses']> = [];
  function project(payload: ReadingEvidence) {
    const row = payload.reading;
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
      const kinds: readonly string[] = graphGlossary.facts[predicate].source;
      if (!kinds.includes(entity.kind)) throw Error('Invalid fact owner ' + predicate);
      entity.facts.push({ id: keyOf('fact', owner, predicate, ref), predicate, value, evidence: [ref] });
    }
    function edge(kind: keyof typeof graphGlossary.relations, from: string, to: string, occurrence: string,
      qualifier?: [string, string]) {
      const rule: { source: readonly string[]; target: readonly string[] } = graphGlossary.relations[kind];
      if (from === to || !rule.source.includes(entities.get(from)!.kind) || !rule.target.includes(entities.get(to)!.kind))
        throw Error('Invalid reading endpoints ' + kind);
      const id = keyOf('edge', 'sourced', kind, occurrence);
      const prior = relations.get(id);
      if (prior && (prior.source !== from || prior.target !== to || prior.evidence.includes(ref))) throw Error('Conflicting occurrence ' + id);
      const evidence: Some<string> = prior ? add(prior.evidence, ref) : [ref];
      const qualifiers = qualifier ? [{ id: keyOf('fact', id, qualifier[0]), predicate: qualifier[0], value: qualifier[1], evidence }] : [];
      relations.set(id, { id, kind, source:from, target:to, evidence, qualifiers });
    }
    if (row.kind === 'NAME') {
      fact(attest('PLACE', row.place), row.kind, row.name);
    } else if (row.kind === 'MAKKI_MADANI') {
      fact(attest('SURAH', String(row.surah)), row.kind, row.wording);
    } else if (row.kind === 'REVEALED_AT') {
      const subject = attest('SURAH', String(row.surah));
      for (const [place] of row.parts) {
        edge(row.kind, subject, attest('PLACE', place), keyOf(ref, place));
      }
    } else if ('source' in row) {
      const from = attest('PERSON', row.source[0]);
      const to = attest('PERSON', row.target[0]);
      edge(row.kind, from, to, keyOf(from, to));
    } else {
      const event = attest('EVENT', row.event);
      if (row.kind === 'ACTION') {
        const endpoint = (actor: Actor) => {
          return attest(actor.kind, actor.key, actor.scope === 'event' ? event : undefined);
        };
        for (const action of row.actions) {
          const occurrence = keyOf(event, action.occurrence);
          if (action.kind === 'PARTICIPATED_IN') edge(action.kind, endpoint(action.source), event, occurrence);
          else edge(action.kind, endpoint(action.source), endpoint(action.target), occurrence, ['context', event]);
        }
      } else if ('heading' in row) {
        const year = readYearHeading(payload.spans.at(-1)!.passage);
        if (year === undefined) throw Error('Unknown year heading');
        fact(event, row.kind, year);
      } else if ('wording' in row) fact(event, row.kind, row.wording);
      else if ('earlier' in row) {
        for (const earlier of row.earlier) edge(row.kind, attest('EVENT', earlier), event, keyOf(ref, earlier));
      } else if ('later' in row) {
        edge(row.kind, event, attest('EVENT', row.later), ref, row.interval ? ['DURATION', row.interval] : undefined);
      } else if ('target' in row) {
        edge(row.kind, event, attest('EVENT', row.target), ref);
      }
    }
  }
  for (const payload of readingEvidence(input)) project(payload);
  return ordered({ schema: 1, projection: 'integrated', target: 'research',
    entities: [...entities.values()], relations: [...relations.values()], witnesses, evidence: [] });
}
