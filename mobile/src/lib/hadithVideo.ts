import type { HadithLook } from '@shared/video/hadithVideo';
import { HEAD_LOOK } from './filmParts';
import { onPicture, UI_FONT, type Palette } from './theme';

export const HADITH_ART = 'hadith';

export function hadithLook(palette: Palette): HadithLook {
  const { paper, ink, muted, slots } = onPicture(palette, HADITH_ART);
  return { paper, ink, muted, slots, ...HEAD_LOOK, ui: `"${UI_FONT}"` };
}
