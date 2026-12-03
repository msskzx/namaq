import { markTones, type Likeness, type MarkMode } from '@shared/quran/wordMatch';
import { likenessAt, type MatrixLink, type Shared } from './branches';
import { dark, light, type Palette } from './palette';

export type WordMark = { kind: Likeness | 'related'; some?: boolean };

export function markTone(palette: Palette, mark: WordMark): string | undefined {
  return palette.marks[mark.kind === 'related' ? 'root' : mark.kind];
}

export type Band = keyof Palette['bands'];

export const bandTone = (palette: Palette, band: Band) => palette.bands[band];

export const hereTones = (palette: Palette) => ({ band: palette.bands.here, edge: palette.accent });

export const modeTones = (palette: Palette, mode: MarkMode) =>
  markTones(mode, (palette.scheme === 'dark' ? dark : light).marks as Record<Likeness, string | undefined>);

export function sharedMark(shared: Shared & { links?: Map<number, MatrixLink> }, i: number): WordMark | undefined {
  const kind = likenessAt(shared, i);
  if (kind) return { kind };
  const link = shared.links?.get(i);
  return link?.some ? { kind: link.kind, some: true } : undefined;
}

export function sharedTone(palette: Palette, shared: Shared & { links?: Map<number, MatrixLink> }, i: number): string | undefined {
  const mark = sharedMark(shared, i);
  return mark && markTone(palette, mark);
}
