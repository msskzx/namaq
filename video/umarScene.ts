import { FILM_LENGTH, RECORDING_START } from '@shared/scenes/umar';
import { OUTRO } from '@shared/video/recorder';
import { logoUrl } from '@/lib/logo';
import { dark } from '@/lib/palette';
import { UI_FONT } from '@/lib/fonts';

export const length = FILM_LENGTH;
export const audioFilter = `[0:a]atrim=start=${RECORDING_START.toFixed(3)},asetpts=PTS-STARTPTS[out]`;
export const outro = { code: OUTRO, logo: logoUrl(dark.ink), paper: dark.paper, ink: dark.ink, muted: dark.muted, ui: `"${UI_FONT}"` };
