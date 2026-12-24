import type { SceneAssets } from './assets';
import { abasa } from './abasa';
import { adiyat } from './adiyat';
import { hashr } from './hashr';
import { naba } from './naba';
import { naziat } from './naziat';
import { qaf } from './qaf';
import { qalam } from './qalam';
import { qamar } from './qamar';
import { shams } from './shams';
import { waqiah } from './waqiah';

export const DRAWN_ASSETS: Record<string, SceneAssets> = { qaf, qamar, waqiah, hashr, qalam, naba, naziat, abasa, shams, adiyat };
