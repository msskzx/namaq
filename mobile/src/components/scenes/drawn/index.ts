import type { SceneAssets } from './assets';
import { abasa } from './abasa';
import { adiyat } from './adiyat';
import { naba } from './naba';
import { naziat } from './naziat';
import { qaf } from './qaf';
import { qalam } from './qalam';
import { shams } from './shams';
import { waqiah } from './waqiah';

export const DRAWN_ASSETS: Record<string, SceneAssets> = { qaf, waqiah, qalam, naba, naziat, abasa, shams, adiyat };
