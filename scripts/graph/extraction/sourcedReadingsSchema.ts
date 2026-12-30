import type { graphGlossary } from '../../../shared/graphGlossary';
import { z } from 'zod';
import type { ItqanBookData } from '../../../shared/readerBooks';

type Relation = keyof typeof graphGlossary.relations;
type Fact = keyof typeof graphGlossary.facts;
const relations = <const T extends readonly Relation[]>(names: T) => z.enum(names);
const facts = <const T extends readonly Fact[]>(names: T) => z.enum(names);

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
    ...common, kind: relations(['PACT_BROTHER', 'KIN_OF', 'PATERNAL_COUSIN', 'NURSED', 'MILK_SIBLING_OF',
      'ALLIED_WITH', 'MAWLA_OF', 'CALLED_TO_ISLAM']),
    source: person, target: person, cue: text.optional(),
    response: z.strictObject({ stance: z.enum(['doubt', 'denial']), holder: text, anchor: text, wording: text }).optional(),
  }),
  z.strictObject({
    ...event, kind: z.literal('ACTION'), actions: z.array(z.union([
      z.strictObject({ kind: relations(['SENT', 'COMMANDED']), occurrence: slug, source: actorSchema, target: actorSchema }),
      z.strictObject({ kind: z.literal('PARTICIPATED_IN' satisfies Relation), occurrence: slug, source: actorSchema }),
    ])).min(1),
  }),
  z.strictObject({ ...event, kind: facts(['DURATION', 'EVENT_DATE', 'CAUSE', 'OUTCOME']), wording: text }),
  z.strictObject({ ...event, kind: z.literal('EVENT_DATE' satisfies Fact), heading: text, calendar: z.literal('AH'), attribution: text }),
  z.strictObject({ ...event, kind: z.literal('BEFORE' satisfies Relation), earlier: z.array(slug).min(1) }),
  z.strictObject({ ...event, kind: z.literal('BEFORE' satisfies Relation), later: slug, interval: text.optional() }),
  z.strictObject({ ...event, kind: relations(['CAUSED', 'BEFORE']), target: slug, targetName: text }),
  z.strictObject({ ...event, kind: z.enum(['description', 'purpose']) }),
]);
const address = {
  entry: z.number().int().nonnegative(), alternative: slug, basis: text,
  holder: text.optional(), transmitter: text.optional(),
};
const surah = {
  ...address, surah: z.number().int().min(1).max(114), heading: text,
};
const part = z.tuple([slug, text]);
const itqan = z.union([
  z.strictObject({
    ...surah, kind: z.literal('REVEALED_AT' satisfies Relation),
    extent: z.enum(['twice', 'halves']),
    parts: z.array(part).length(2),
  }),
  z.strictObject({ ...surah, kind: z.literal('MAKKI_MADANI' satisfies Fact), wording: text }),
  z.strictObject({ ...address, kind: z.literal('NAME' satisfies Fact), name: text, place: slug, context: text }),
]);
export const inputSchema = z.strictObject({
  siyar: z.strictObject({
    pins,
    eventNames: z.record(slug, z.array(text).min(1)),
    personNames: z.record(slug, z.array(text).min(1)),
    eventActors: z.record(slug, z.record(slug, z.strictObject({
      kind: actorSchema.shape.kind, names: z.array(text).min(1),
    }))),
    readings: z.array(siyar).min(1),
  }),
  itqan: z.strictObject({
    edition: z.strictObject({ book: z.number().int(), sha: text }), pins, readings: z.array(itqan).min(1),
  }),
});

export type Input = z.infer<typeof inputSchema>;
export type Actor = z.infer<typeof actorSchema>;
export type SiyarReading = z.infer<typeof siyar>;
export type ItqanReading = z.infer<typeof itqan>;
type Reading = SiyarReading | ItqanReading;
export type Span = { entryStart?: number; anchor: string; passage: string; start: number; end: number; hash: string };
export type ReadingEvidence = {
  id: string; source: string; spans: Span[]; reading: Reading;
  issue?: { page:string; quote:string; question:string };
  edition?: ItqanBookData['source']; status?: 'DISPUTED';
};
