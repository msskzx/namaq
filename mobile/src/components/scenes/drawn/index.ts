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
import { duha } from './duha';
import { farsh } from './farsh';
import { inshiqaq } from './inshiqaq';
import { maeen } from './maeen';
import { mahd } from './mahd';
import { waqiah } from './waqiah';

export const DRAWN_ASSETS: Record<string, SceneAssets> = { mahd, qaf, farsh, qamar, waqiah, hashr, maeen, qalam, naba, naziat, abasa, inshiqaq, shams, duha, adiyat };
