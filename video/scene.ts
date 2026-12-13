import { DARK_SEA_STEPS } from '@shared/quran/scenes/darkSea';
import { OUTRO } from '@shared/video/recorder';
import { logoUrl } from '@/lib/logo';
import { dark } from '@/lib/palette';
import { UI_FONT } from '@/lib/fonts';

export const pages = DARK_SEA_STEPS.map(step => ({ layer: step.layer, parts: step.parts?.length ?? 0 }));

export const outro = { code: OUTRO, logo: logoUrl(dark.ink), paper: dark.paper, ink: dark.ink, muted: dark.muted, ui: `"${UI_FONT}"` };
