import type { Frame } from './pen';
import { waqiahShots } from './waqiah';

export { TINTS } from './pen';
export { waqiahFrames } from './waqiah';

export type Shot = { frame: Frame; sheets: readonly string[]; length: number };
export const LIVE_SHOTS: Record<string, readonly Shot[]> = { waqiah: waqiahShots };
