import { bulgeAt, bulgeStars } from '@shared/scenes/galaxy';
import { GALAXY_SKSL } from '@/components/scenes/galaxyShader';
import { BULGE_DOTS, TIME_SCALE, galaxyRadius, galaxyUniforms } from '@/components/scenes/galaxyLook';
import { RAHMAN_ART } from '@/lib/palette';

export { BULGE_DOTS, GALAXY_SKSL, RAHMAN_ART, TIME_SCALE, galaxyRadius, galaxyUniforms };

const stars = bulgeStars();
export const bulge = (t: number, cx: number, cy: number, radius: number) =>
  stars.map(star => { const [x, y] = bulgeAt(star, t); return { big: star.big, x: cx + x * radius, y: cy + y * radius }; });
