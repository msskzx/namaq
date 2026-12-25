import { z } from 'zod';
import { loadStorePage, pageAnchors } from '../../src/lib/history/sourceStore';
import { siyar } from '../../mobile/src/lib/graph/historyCites';
import { siyarPieces } from '../../shared/siyarCites';
import type { AppCite } from '../../shared/battles/battle';

export const SIYAR = 'siyar-alam-al-nubala-risalah';
export const ANCHOR = z.string().regex(/^\d\/\d+-p\d+$/);

export function paragraph(at: string) {
  const [volume, page] = at.split('-')[0].split('/');
  const stored = loadStorePage('.', SIYAR, Number(volume), page);
  const text = stored && pageAnchors(Number(volume), page, stored.body).get(at);
  if (!text) throw Error(`no paragraph ${at} in the Siyar`);
  return { volume: Number(volume), page: Number(page), text };
}

export function siyarQuote(from: { at: string; to?: string; text: string }): AppCite {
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
