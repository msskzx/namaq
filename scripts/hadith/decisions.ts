import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';

// see docs/data-pipelines.md

const printedPage = z.string().regex(/[ء-ي].*[٠-٩]+\/[٠-٩]+/, 'names the printed edition, then its volume/page');
const place = {
  book: z.enum(['bukhari', 'muslim']),
  n: z.number().int().positive(),
  route: z.string().optional(),
  witness: printedPage,
  note: z.string().optional(),
};

export const TextFixSchema = z.strictObject({ ...place, decision: z.literal('fix'), wrong: z.string().min(1), right: z.string().min(1) });
export const KeptDifferenceSchema = z.strictObject({
  ...place,
  decision: z.literal('kept'),
  why: z.enum(['print', 'alignment']),
  against: z.number().int().positive(),
  ours: z.string(),
  theirs: z.string(),
  times: z.number().int().positive().default(1),
}).refine(kept => kept.ours || kept.theirs, 'a kept difference names our run, the witness run, or both');
export const TextDecisionsSchema = z.array(z.discriminatedUnion('decision', [TextFixSchema, KeptDifferenceSchema]));

export type TextFix = z.infer<typeof TextFixSchema>;
export type KeptDifference = z.infer<typeof KeptDifferenceSchema>;
export type TextDecision = TextFix | KeptDifference;
export const DECISIONS = join(__dirname, '../../data/hadith/sahih-text-decisions.json');

const keyOf = (decision: TextDecision) => decision.decision === 'fix'
  ? `fix ${decision.book} ${decision.n}/${decision.route ?? ''} ${decision.wrong}`
  : `kept ${decision.book} ${decision.n}/${decision.route ?? ''} ${decision.against} ${decision.ours}|${decision.theirs}`;

export function readDecisions(): TextDecision[] {
  const decisions = TextDecisionsSchema.parse(JSON.parse(readFileSync(DECISIONS, 'utf8')));
  const seen = new Set<string>();
  for (const decision of decisions) {
    const key = keyOf(decision);
    if (seen.has(key)) throw new Error(`${DECISIONS}: two records for ${key}`);
    seen.add(key);
  }
  return decisions;
}
