import type { HadithLook } from '@shared/video/hadithVideo';
import { HEAD_LOOK } from './filmParts';
import { onPicture, UI_FONT, type Palette } from './theme';

export const HADITH_ART = 'hadith';

export const hadithFilmLook = (palette: Palette) => hadithLook(onPicture(palette, HADITH_ART));

export function hadithLook({ paper, ink, muted, slots }: Palette): HadithLook {
  return { paper, ink, muted, slots, ...HEAD_LOOK, ui: `"${UI_FONT}"` };
}
