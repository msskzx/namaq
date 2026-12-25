import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod';
import { pinnedJson } from '../inputs/pinned';

// see docs/data-pass/lubab-al-nuqul-edition.md

const place = {
  page: z.number().int().positive(),
  witness: z.string().regex(/[ء-ي].*(?: ص |[٠-٩]+\/)[٠-٩]+/, 'names the printed edition, then its page'),
  note: z.string().optional(),
};

export const LubabDecisionSchema = z.discriminatedUnion('decision', [
  z.strictObject({ ...place, decision: z.literal('fix'), wrong: z.string().min(1), right: z.string().min(1) })
    .refine(fix => fix.wrong !== fix.right, 'a fix changes the text'),
  z.strictObject({ ...place, decision: z.literal('kept'), after: z.string(), ours: z.string(), theirs: z.string() })
    .refine(kept => kept.ours || kept.theirs, 'a kept difference names our words, theirs, or both'),
]);
export type LubabDecision = z.infer<typeof LubabDecisionSchema>;
export type LubabFix = Extract<LubabDecision, { decision: 'fix' }>;
export type LubabKept = Extract<LubabDecision, { decision: 'kept' }>;
export interface LubabPage { readonly page: number; readonly text: string }

const AYAH_NUMBER_OF_THE_ONLINE_COPY = / ?\[[^\]]*\]/g;
const DECISIONS = join(__dirname, '../../data/books/lubab-al-nuqul/text-decisions.json');

export const readLubabDecisions = (): LubabDecision[] => z.array(LubabDecisionSchema).parse(JSON.parse(readFileSync(DECISIONS, 'utf8')));

export const lubabCopy = (): LubabPage[] => pinnedJson<{ pages: LubabPage[] }>('turath-2247').pages;

export function correctPage({ page, text }: LubabPage, fixes: readonly LubabFix[]): string {
  const places = fixes.map(fix => {
    const start = text.indexOf(fix.wrong);
    if (start < 0 || text.indexOf(fix.wrong, start + 1) >= 0) throw new Error(`Lubab al-Nuqul p. ${page}: «${fix.wrong}» does not occur exactly once`);
    return { start, end: start + fix.wrong.length, right: fix.right };
  }).sort((a, b) => a.start - b.start);
  let corrected = '', from = 0;
  for (const { start, end, right } of places) {
    if (start < from) throw new Error(`Lubab al-Nuqul p. ${page}: two fixes overlap at «${text.slice(start, end)}»`);
    corrected += text.slice(from, start) + right;
    from = end;
  }
  return corrected + text.slice(from);
}

export function lubabPages(): LubabPage[] {
  const fixes = Map.groupBy(readLubabDecisions().filter(each => each.decision === 'fix'), fix => fix.page);
  const pages = lubabCopy();
  for (const page of fixes.keys()) if (!pages.some(each => each.page === page)) throw new Error(`Lubab al-Nuqul has no page ${page}`);
  return pages.map(each => ({ page: each.page, text: correctPage(each, fixes.get(each.page) ?? []).replace(AYAH_NUMBER_OF_THE_ONLINE_COPY, '') }));
}
