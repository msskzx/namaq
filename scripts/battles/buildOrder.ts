import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { type Outputs, writeBuild } from '../build/manifest';
import { readMonth } from '../../src/lib/model/dateReader';
import type { AppBattleOrder } from '../../shared/battles/order';
import { ANCHOR, SIYAR, siyarQuote } from './siyarQuote';

// see docs/plans/maps/empires-layer.md
const FILE = 'data/entities/battleOrder.json';

const file = z.object({
  years: z.array(z.object({
    year: z.number().int().positive(),
    battles: z.array(z.object({ battle: z.string(), at: ANCHOR, text: z.string().min(1), asTold: z.literal(true).optional() }).strict()).min(2),
  }).strict()),
}).strict();
type Told = z.infer<typeof file>['years'][number]['battles'][number];

const turnIn = (at: string) => at.split(/\/|-p/).map(Number);

function follows(before: Told, after: Told) {
  const [first, next] = [readMonth(before.text), readMonth(after.text)];
  if (first !== undefined && next !== undefined && first !== next) return first < next;
  const [a, b] = [turnIn(before.at), turnIn(after.at)];
  const differs = a.findIndex((part, i) => part !== b[i]);
  return differs >= 0 && a[differs] < b[differs];
}

export function orderOutputs(): Outputs {
  const { years } = file.parse(JSON.parse(readFileSync(FILE, 'utf8')));
  const out: AppBattleOrder = years.map(({ year, battles }) => ({
    year,
    battles: battles.map((told, i) => {
      if (i && !follows(battles[i - 1], told)) throw Error(`the Siyar does not put ${told.battle} after ${battles[i - 1].battle}`);
      return { battle: told.battle, ref: siyarQuote(told), ...(told.asTold && { asTold: told.asTold }) };
    }),
  }));
  return { 'shared/data/battles/order.json': `${JSON.stringify(out)}\n` };
}

if (process.argv[1]?.endsWith('buildOrder.ts')) void writeBuild('battles:order', [FILE, `data/history/sources/${SIYAR}`, 'shared/data/quran/surahs.json'], orderOutputs);
