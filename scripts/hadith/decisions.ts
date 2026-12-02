import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';

// see docs/data-pipelines.md

export const DECISIONS = join(__dirname, '../../data/hadith/sahih-text-decisions.json');

const printedPage = z.string().regex(/[٠-٩]+\/[٠-٩]+/, 'names the printed volume/page that shows it');
const place = { book: z.enum(['bukhari', 'muslim']), n: z.number().int().positive(), route: z.string().optional(), witness: printedPage, note: z.string().optional() };

const Fix = z.object({ ...place, decision: z.literal('fix'), wrong: z.string().min(1), right: z.string().min(1) }).strict();
const Kept = z.object({ ...place, decision: z.literal('kept'), ours: z.string(), theirs: z.string() }).strict()
  .refine(kept => kept.ours || kept.theirs, 'a kept difference names our text, the witness text, or both');
const Decision = z.union([Fix, Kept]);

export type TextFix = z.infer<typeof Fix>;
export type KeptDifference = z.infer<typeof Kept>;
export type TextDecision = TextFix | KeptDifference;

export function readDecisions(): TextDecision[] {
  return z.array(Decision).parse(JSON.parse(readFileSync(DECISIONS, 'utf8')));
}
