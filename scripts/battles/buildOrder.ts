import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { type Outputs, writeBuild } from '../build/manifest';
import { readMonth } from '../../src/lib/model/dateReader';
import type { AppBattleOrder } from '../../shared/battles/order';
import { siyarPieces } from '../../shared/siyarCites';
import { ANCHOR, SIYAR, siyarQuote } from './siyarQuote';

// see docs/plans/maps/empires-layer.md
const FILE = 'data/entities/battleOrder.json';

const file = z.object({
  years: z.array(z.object({
    year: z.number().int().positive(),
    battles: z.array(z.object({ battle: z.string(), cites: z.array(z.object({ at: ANCHOR, text: z.string().min(1) }).strict()).min(1), asTold: z.literal(true).optional() }).strict()).min(2),
  }).strict()),
}).strict();
type Told = z.infer<typeof file>['years'][number]['battles'][number];

const turnIn = (at: string) => at.split(/\/|-p/).map(Number);

const monthOf = ({ cites }: Told) => siyarPieces(cites[0].text).map(readMonth).findLast(month => month !== undefined);

function isAfter(before: Told, after: Told) {
  const [a, b] = [turnIn(before.cites[0].at), turnIn(after.cites[0].at)];
  const differs = a.findIndex((part, i) => part !== b[i]);
  return differs >= 0 && a[differs] < b[differs];
}

function checkOrder(year: number, battles: readonly Told[]) {
  let latest = 0;
  battles.forEach((told, i) => {
    const month = monthOf(told);
    if (month !== undefined && month < latest) throw Error(`${told.battle} is in month ${month} of the year ${year}, after a battle of month ${latest}`);
    const dated = i > 0 && month !== undefined && monthOf(battles[i - 1]) !== undefined && month !== latest;
    if (i && !dated && !isAfter(battles[i - 1], told)) throw Error(`the Siyar does not put ${told.battle} after ${battles[i - 1].battle}`);
    latest = month ?? latest;
  });
}

export function orderOutputs(): Outputs {
  const { years } = file.parse(JSON.parse(readFileSync(FILE, 'utf8')));
  years.forEach(({ year, battles }) => checkOrder(year, battles));
  const out: AppBattleOrder = years.map(({ year, battles }) => ({
    year,
    battles: battles.map(({ battle, cites, asTold }) => ({ battle, refs: cites.map(siyarQuote), ...(asTold && { asTold }) })),
  }));
  return { 'shared/data/battles/order.json': `${JSON.stringify(out)}\n` };
}

if (process.argv[1]?.endsWith('buildOrder.ts')) void writeBuild('battles:order', [FILE, `data/history/sources/${SIYAR}`, 'shared/data/quran/surahs.json'], orderOutputs);
