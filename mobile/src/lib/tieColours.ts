import type { StepKind } from '@shared/tarajimGraph';
import type { Palette } from './theme';

export const DOUBT = 'على خلاف';

export const kindColor = (palette: Palette, kind: StepKind) =>
  ({ parent: palette.ties.lineage, child: palette.ties.lineage, spouse: palette.ties.spouse, sibling: palette.ties.sibling, cousin: palette.ties.cousin, inlaw: palette.ties.inlaw, companion: palette.muted, accompanied: palette.muted })[kind];
