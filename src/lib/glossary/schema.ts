import { z } from 'zod';

export const arabicLetter = /(?=\p{Script=Arabic})\p{L}/u;
const key = z.string().regex(/^[A-Za-z][A-Za-z0-9._-]*$/);
const phrase = z.string().trim().min(1);
const common = {
  id: key, domain: key, label: phrase.regex(arabicLetter), definition: phrase,
  revision: z.number().int().positive(), status: z.literal('active'),
  adr: z.string().regex(/^\d{4}$/), handler: z.literal('manual'),
  aliases: z.array(key).default([]),
};
const predicate = {
  ...common, order: z.number().int().nonnegative(), from: z.array(key).min(1),
};
export const definition = z.discriminatedUnion('kind', [
  z.strictObject({ ...common, kind: z.literal('entity'), parent: key.optional(), sourceOnly: z.literal(true).optional(), evidence: z.literal('attestation') }),
  z.strictObject({ ...predicate, kind: z.literal('property'), projectsTo: key.optional(), unitFrom: z.array(key).optional(), evidence: z.literal('statement'),
    shape: z.enum(['classified','parsed','parsedOrSpans','spans']), cardinality: z.literal('multiple') }),
  z.strictObject({ ...predicate, kind: z.literal('relation'), evidence: z.literal('statement+endpoints'),
    shape: z.enum(['object','classified','reserved','reading']), to: z.array(key).min(1),
    inverse: key.optional(), reverseLabel: phrase.optional(), qualifiers: z.array(key) }),
  z.strictObject({ ...common, kind: z.literal('vocabulary'), evidence: z.literal('reading only'),
    predicate: key, include: z.array(phrase).min(1), exclude: z.array(phrase), context: phrase.optional() }),
]);

export type Definition = z.infer<typeof definition>;
