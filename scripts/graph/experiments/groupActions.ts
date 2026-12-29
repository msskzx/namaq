import { z } from 'zod';
import { keyOf } from '../../../src/lib/knowledge/evidence';
import type { Entity, Relation, Some } from '../../../src/lib/knowledge/types';
import { canonical, digest, ordered, type Graph } from '../assembly/records';
import { verifiedPassages } from '../extraction/eventReadings';

const text = z.string().trim().min(1);
const actor = z.strictObject({
  kind: z.enum(['PERSON', 'GROUP']),
  key: text,
  scope: z.enum(['event', 'shared']),
  wording: text,
});
const action = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.enum(['SENT', 'COMMANDED']), occurrence: text, from: actor, to: actor }),
  z.strictObject({ kind: z.literal('PARTICIPATED_IN'), occurrence: text, from: actor }),
]);
const reading = z.strictObject({
  event: text.regex(/^[a-z0-9-]+$/), name: text, anchor: text, hash: text, quote: text,
  actions: z.array(action).min(1),
});
type Actor = z.infer<typeof actor>;

function include(refs: Some<string>, ref: string): Some<string> {
  return refs.includes(ref) ? refs : [refs[0], ...refs.slice(1), ref];
}

export function groupActions(input: unknown): Graph {
  const entities = new Map<string, Entity>();
  const relations = new Map<string, Relation>();
  const witnesses: NonNullable<Graph['witnesses']> = [];
  for (const row of z.array(reading).parse(input)) {
    const source = verifiedPassages([{ anchor: row.anchor, hash: row.hash }]);
    const passage = source.paragraphs[0].passage;
    const start = passage.indexOf(row.quote);
    if (start < 0 || start !== passage.lastIndexOf(row.quote)) throw Error('Missing or ambiguous action quote ' + row.anchor);
    const event = keyOf('EVENT', row.event);
    const id = keyOf('ACTION_READING', event, row.anchor, String(start), String(start + row.quote.length));
    const ref = keyOf('canonical', id);
    if (witnesses.some(w => w.id === ref)) throw Error('Combine actions from the same quote ' + row.anchor);
    const mentions: { entity: string; wording: string }[] = [];
    function attest(kind: string, id: string) {
      const found = entities.get(id);
      if (found) found.attestations = include(found.attestations, ref);
      else entities.set(id, { id, kind, attestations: [ref], facts: [] });
      return id;
    }
    function endpoint(person: Actor) {
      if (!row.quote.includes(person.wording)) throw Error('Missing actor wording ' + person.wording);
      const entity = attest(person.kind, person.scope === 'event'
        ? keyOf(person.kind, 'local', event, person.key)
        : keyOf(person.kind, person.key));
      if (!mentions.some(m => m.entity === entity && m.wording === person.wording)) {
        mentions.push({ entity, wording: person.wording });
      }
      return entity;
    }
    attest('EVENT', event);
    for (const claim of row.actions) {
      const { kind, occurrence } = claim;
      const from = endpoint(claim.from);
      const to = kind === 'PARTICIPATED_IN' ? event : endpoint(claim.to);
      if (from === to) throw Error('Self-directed action ' + occurrence);
      const id = keyOf('edge', event, kind, occurrence);
      const previous = relations.get(id);
      if (previous && (previous.from !== from || previous.to !== to)) throw Error('Conflicting occurrence ' + id);
      const evidence: Some<string> = previous ? include(previous.evidence, ref) : [ref];
      const qualifiers = kind === 'PARTICIPATED_IN' ? [] : [{
        id: keyOf('fact', id, 'context'), predicate: 'context', value: event, evidence,
      }];
      relations.set(id, { id, from, to, kind, evidence, qualifiers });
    }
    const payload = { id, event, name: row.name, basis: row.quote, ...source, mentions };
    witnesses.push({ id: ref, hash: digest(canonical(payload)), payload });
  }
  return ordered({
    schema: 1, projection: 'group-actions', target: 'research',
    entities: [...entities.values()], relations: [...relations.values()], witnesses, evidence: [],
  });
}

export function actionsAt(graph: Graph, event: string, actor: string) {
  return graph.relations.filter(edge => (edge.from === actor || edge.to === actor) &&
    (edge.kind === 'PARTICIPATED_IN' ? edge.to === event :
      edge.qualifiers.some(fact => fact.predicate === 'context' && fact.value === event)));
}
