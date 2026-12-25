import type { QuizLook } from '@shared/video/quizVideo';
import { QURAN_FAMILY } from '@/components/quran/text/quranFont';
import { HEAD_LOOK } from './filmParts';
import { logoUrl } from './logo';
import { bandTone } from './marks';
import { UI_FONT, type Palette } from './theme';

export const quizLook = (palette: Palette): QuizLook => ({
  paper: palette.paper, green: palette.green, lifted: palette.paperDeep, ink: palette.ink, muted: palette.muted, rule: palette.rule, quote: palette.quote, accent: palette.accent,
  right: palette.rightFill, onRight: palette.onRight, band: bandTone(palette, 'mark'),
  ...HEAD_LOOK, ui: `"${UI_FONT}"`, quran: `"${QURAN_FAMILY}"`, logo: logoUrl(palette.ink),
});
