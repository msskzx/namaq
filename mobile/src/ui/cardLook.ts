import type { ViewStyle } from 'react-native';
import { CARD, PAGE_GUTTER, type Palette } from '../lib/theme';

export const CARD_EDGE = 1;

export function cardLook(palette: Palette, { nested, bleed, frameless = false, open = false, shared = false, atTop, pad, gap, spine, picked, dashed, outline, faded, clip }: {
  nested: boolean;
  bleed: boolean;
  frameless?: boolean;
  open?: boolean;
  shared?: boolean;
  atTop: boolean;
  pad: number | [number, number];
  gap?: number;
  spine: boolean;
  picked: boolean;
  dashed: boolean;
  outline?: string;
  faded: boolean;
  clip: boolean;
}): ViewStyle {
  const padTop = typeof pad === 'number' ? pad : pad[0];
  const padding = typeof pad === 'number' ? { padding: pad } : { paddingVertical: pad[0], paddingHorizontal: pad[1] };
  if (nested) return {
    borderTopWidth: atTop ? 0 : 1, borderColor: palette.rule, gap,
    ...(faded ? { borderStyle: 'dashed' as const, backgroundColor: 'transparent' } : null),
    ...padding, ...(clip ? { overflow: 'hidden' as const } : null),
  };
  const said = picked || dashed || faded || spine || !!outline;
  const padSide = typeof pad === 'number' ? pad : pad[1];
  if (open && !bleed && !said) return { gap, paddingVertical: padTop, ...(padSide ? null : { marginHorizontal: -PAGE_GUTTER }), ...(clip ? { overflow: 'hidden' as const } : null) };
  const bare = frameless || ((open || shared) && !said);
  const edge = frameless ? palette.card : palette.rule;
  if (bleed) return {
    marginHorizontal: -PAGE_GUTTER, borderTopWidth: bare ? 0 : 1, borderBottomWidth: bare ? 0 : 1, borderColor: palette.rule,
    backgroundColor: faded ? palette.paperDeep : palette.card, gap,
    ...(faded || dashed ? { borderStyle: 'dashed' as const } : null),
    paddingVertical: padTop, paddingHorizontal: padSide > 0 ? PAGE_GUTTER : 0,
    ...(clip ? { overflow: 'hidden' as const } : null),
  };
  return {
    ...CARD, borderWidth: shared && !said ? 0 : CARD_EDGE, borderColor: picked ? palette.ink : outline ?? edge,
    backgroundColor: outline ? 'transparent' : faded ? palette.paperDeep : palette.card, gap,
    ...padding, ...(spine ? { borderStartWidth: 5 } : null),
    ...(dashed || faded ? { borderStyle: 'dashed' as const } : null),
    ...(clip ? { overflow: 'hidden' as const } : null),
  };
}
