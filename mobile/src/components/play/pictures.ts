import type { GameId } from '@shared/play/games';
import type { ThingId } from '@shared/play/hear';
import type { LetterId } from '@shared/play/letters';

export const DRAWN = { width: 440, height: 956, middle: 330 };

export const THING_PICTURE: Record<ThingId, number> = {
  moon: require('../../../assets/play/moon.webp'),
  sun: require('../../../assets/play/sun.webp'),
  sea: require('../../../assets/play/sea.webp'),
  ship: require('../../../assets/play/ship.webp'),
  mountain: require('../../../assets/play/mountain.webp'),
  palm: require('../../../assets/play/palm.webp'),
};

export const GARDEN = {
  dry: require('../../../assets/play/ground-dry.webp') as number,
  wet: require('../../../assets/play/ground-wet.webp') as number,
  green: require('../../../assets/play/ground-green.webp') as number,
  cloud: require('../../../assets/play/cloud.webp') as number,
  rain: require('../../../assets/play/rain.webp') as number,
  sprout: require('../../../assets/play/sprout.webp') as number,
  tree: require('../../../assets/play/tree.webp') as number,
  stone: require('../../../assets/play/stone.webp') as number,
  date: require('../../../assets/play/date.webp') as number,
  hole: require('../../../assets/play/hole.webp') as number,
  mound: require('../../../assets/play/mound.webp') as number,
};

export const LETTER_PICTURE: Record<LetterId, number> = {
  أ: require('../../../assets/play/land.webp'),
  ب: THING_PICTURE.sea,
  م: require('../../../assets/play/rainy.webp'),
  ن: THING_PICTURE.palm,
  ق: THING_PICTURE.moon,
  ش: THING_PICTURE.sun,
};

export const GAME_COVER: Record<GameId, number> = { hear: THING_PICTURE.moon, plant: THING_PICTURE.palm, letters: LETTER_PICTURE.م };
