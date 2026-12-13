import { DARK_SEA_STEPS } from '@shared/quran/scenes/darkSea';
import { OUTRO } from '@shared/video/recorder';
import { logoUrl } from '@/lib/logo';
import { dark } from '@/lib/palette';
import { UI_FONT } from '@/lib/fonts';

const said = (step: (typeof DARK_SEA_STEPS)[number]) => step.sayings.map(saying => `${saying.text} ${saying.by} ${saying.source.book}`);

export const pages = DARK_SEA_STEPS.map((step, i) => ({
  layer: step.layer,
  text: (i === 0 ? DARK_SEA_STEPS.map(each => each.phrase) : [step.phrase, ...said(step)]).join(' '),
  parts: step.parts?.length ?? 0,
}));

export const outro = { code: OUTRO, logo: logoUrl(dark.ink, dark.accent), paper: dark.paper, ink: dark.ink, muted: dark.muted, ui: `"${UI_FONT}"` };
