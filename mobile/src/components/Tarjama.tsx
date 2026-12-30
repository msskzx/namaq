import { num } from '@shared/quran/arabicNumber';
import { siyarUrl } from '@shared/siyarPages';
import { volumeLabel } from '@shared/tarajim';
import { sourceById } from '@shared/sources';
import type { QuizSource } from '@shared/quiz/sources';
import Preserved, { CopyPassages } from '@/ui/Preserved';
import { NoCopy } from '@/ui/copySlot';
import { useTarjama } from '@/lib/tarjama';
import type { Palette } from '@/lib/theme';

const CARD_LINES = 9;
const CARD_PAGES = 2;
const words = (palette: Palette) => ({ color: palette.ink, fontSize: 18, lineHeight: 34, textAlign: 'right' as const, writingDirection: 'rtl' as const });

const siyar = sourceById('siyar')!;

export function tarjamaSource(entry: { volume: number; from: string; to: string }, last?: number): QuizSource {
  const { book, part } = volumeLabel(entry.volume);
  const end = last ?? Number(entry.to);
  const at = `${part !== undefined ? `${num(part)}/` : ''}${num(Number(entry.from))}${end > Number(entry.from) ? `–${num(end)}` : ''}`;
  return { book, author: 'الذهبي', at, url: siyarUrl(entry.volume, Number(entry.from)), ...(siyar.edition && { edition: siyar.edition }) };
}

export const cardPages = (entry: { from: string; to: string }) => Math.min(Number(entry.from) + CARD_PAGES - 1, Number(entry.to));

export function TarjamaCard({ slug, palette }: { slug: string; palette: Palette }) {
  const pages = useTarjama(slug);
  if (!pages) return null;
  const shown = pages.slice(0, CARD_PAGES).map(page => page.words);
  return <>
    <NoCopy><Preserved passage={shown} quran={palette.quote} lines={CARD_LINES} style={words(palette)} /></NoCopy>
    <CopyPassages passages={shown} cut={pages.length > CARD_PAGES} />
  </>;
}
