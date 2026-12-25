import { readFileSync } from 'node:fs';
import { z } from 'zod';
import { type Outputs, writeBuild } from '../build/manifest';
import { pinnedJson } from '../inputs/pinned';
import { loadStorePage, pageAnchors } from '../../src/lib/history/sourceStore';
import { readYear, readYearHeading } from '../../src/lib/model/dateReader';
import { siyar } from '../../mobile/src/lib/graph/historyCites';
import { siyarPieces } from '../../shared/siyarCites';
import { sourceById } from '../../shared/sources';
import type { AppCite } from '../../shared/battles/battle';
import { STATE_IDS, type AppLands } from '../../shared/battles/states';
import { num } from '../../shared/quran/arabicNumber';

// see docs/plans/maps/empires-layer.md
const FILE = 'data/entities/lands.json';
const SIYAR = 'siyar-alam-al-nubala-risalah';

const ANCHOR = z.string().regex(/^\d\/\d+-p\d+$/);

const cite = z.discriminatedUnion('book', [
  z.object({ book: z.literal('siyar'), at: ANCHOR, to: ANCHOR.optional(), text: z.string().min(1), under: z.string().optional() }).strict(),
  z.object({ book: z.literal('futuh-misr'), page: z.number().int(), shamela: z.number().int(), text: z.string().min(1) }).strict(),
  z.object({ book: z.literal('spruner-menke') }).strict(),
]);
const file = z.object({
  arcs: z.array(z.array(z.tuple([z.number(), z.number()])).min(2)),
  eras: z.array(z.object({ from: z.number().int().positive(), starts: z.string().optional(), within: z.string(), cites: z.array(cite) }).strict()).min(1),
  lands: z.array(z.object({
    slug: z.string(), name: z.string(), rings: z.array(z.array(z.number().int()).min(1)).min(1),
    held: z.array(z.object({ by: z.array(z.enum(STATE_IDS)).min(1).max(2), from: z.number().int().positive(), cites: z.array(cite).min(1) }).strict()).min(1),
    taken: z.array(z.object({ year: z.number().int().positive(), cite }).strict()),
  }).strict()),
}).strict();
type Cite = z.infer<typeof cite>;

function paragraph(at: string) {
  const [volume, page] = at.split('-')[0].split('/');
  const stored = loadStorePage('.', SIYAR, Number(volume), page);
  const text = stored && pageAnchors(Number(volume), page, stored.body).get(at);
  if (!text) throw Error(`no paragraph ${at} in the Siyar`);
  return { volume: Number(volume), page: Number(page), text };
}

function refOf(from: Cite): AppCite {
  if (from.book === 'spruner-menke') {
    const { title, link } = sourceById('spruner-menke')!;
    return { text: '', cite: title.ar, url: link.url };
  }
  if (from.book === 'siyar') {
    const { volume, page, text } = paragraph(from.at);
    const end = from.to ? paragraph(from.to) : undefined;
    const said = end ? `${text} ${end.text}` : text;
    let read = 0;
    for (const piece of siyarPieces(from.text)) {
      const at = said.indexOf(piece, read);
      if (at < 0) throw Error(`${from.at} does not say «${piece}»`);
      read = at + piece.length;
    }
    return siyar(volume, page, from.text, end?.page);
  }
  const { pages } = pinnedJson<{ pages: { text: string; page: number }[] }>('turath-11404');
  const printed = pages[from.shamela - 1];
  if (printed.page !== from.page || !printed.text.includes(from.text)) throw Error(`futuh-misr ${from.page} does not say «${from.text}»`);
  const { title, link } = sourceById('futuh-misr')!;
  return { text: from.text, cite: `${title.ar}، ص ${num(from.page)}`, url: `${link.url}/${from.shamela}` };
}

function datedRef(year: number, from: Cite): AppCite {
  if (from.book !== 'siyar') throw Error(`the year ${year} needs a page of the Siyar`);
  const said = from.under ? readYearHeading(paragraph(from.under).text.split(':')[0]) : readYear(siyarPieces(from.text).at(-1)!);
  if (said !== year) throw Error(`${from.at} gives the year ${said}, not ${year}`);
  return refOf(from);
}

export function landsOutputs(): Outputs {
  const { arcs, eras, lands } = file.parse(JSON.parse(readFileSync(FILE, 'utf8')));
  const out: AppLands = {
    arcs,
    eras: eras.map(({ cites, ...era }, i) => {
      if (i && !cites.length) throw Error(`the era from ${era.from} has no source`);
      return { ...era, refs: cites.map(each => datedRef(era.from, each)) };
    }),
    lands: lands.map(({ slug, name, rings, held, taken }) => ({
      slug, name, rings,
      held: held.map(({ by, from, cites }) => ({ by, from, refs: cites.map(refOf) })),
      taken: taken.map(each => ({ year: each.year, ref: datedRef(each.year, each.cite) })),
    })),
  };
  return { 'shared/data/battles/lands.json': `${JSON.stringify(out)}\n` };
}

if (process.argv[1]?.endsWith('buildLands.ts')) void writeBuild('battles:lands', [FILE, `data/history/sources/${SIYAR}`, 'shared/data/quran/surahs.json'], landsOutputs);
