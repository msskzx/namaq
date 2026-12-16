import { GALAXY, PATTERN, TIME_SCALE } from '@shared/scenes/galaxy';
import { parseHex } from '../../lib/contrast';
import { RAHMAN_ART } from '../../lib/palette';

const unit = (hex: string) => { const { r, g, b } = parseHex(hex); return [r / 255, g / 255, b / 255]; };

export const GALAXY_CELL = 2.5;
export const GALAXY_FILL = 0.96;
export const BULGE_DOTS = { small: 0.8, big: 1.3, ink: 0.8 };

export function galaxyRadius(width: number, height: number): number {
  let wide = 0, tall = 0;
  for (let k = 0; k < 360; k++) {
    const phi = (k * Math.PI) / 180;
    wide = Math.max(wide, Math.abs(Math.cos(phi) * Math.cos(GALAXY.turn) - Math.sin(phi) * Math.cos(GALAXY.tilt) * Math.sin(GALAXY.turn)));
    tall = Math.max(tall, Math.abs(Math.cos(phi) * Math.sin(GALAXY.turn) + Math.sin(phi) * Math.cos(GALAXY.tilt) * Math.cos(GALAXY.turn)));
  }
  return GALAXY_FILL * Math.min(width / 2 / wide, height / 2 / tall);
}

export const galaxyUniforms = (width: number, height: number, time: number, px: number) => ({
  res: [width, height], time, px, radius: galaxyRadius(width, height), cell: GALAXY_CELL,
  tilt: GALAXY.tilt, turn: GALAXY.turn, core: GALAXY.core, pitch: GALAXY.pitch, armFrom: GALAXY.armFrom, armTo: GALAXY.armTo,
  pattern: PATTERN, discScale: GALAXY.discScale, ink: unit(RAHMAN_ART.table), brown: unit(RAHMAN_ART.title),
});

export { TIME_SCALE };
