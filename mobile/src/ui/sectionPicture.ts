import { HEAD_ART, HEAD_ART_SHAPE, type HeadArt } from '@/ui/headArt';

export type SectionPicture = { source: number; shape: number; from?: number };

const DOOR_SHAPE = 504 / 1600;

export const DOOR_ART = {
  people: require('../../assets/doors/people.webp') as number,
  stories: require('../../assets/doors/stories.webp') as number,
  battles: require('../../assets/doors/battles.webp') as number,
  map: require('../../assets/doors/map.webp') as number,
  nasab: require('../../assets/doors/nasab.webp') as number,
  ties: require('../../assets/doors/ties.webp') as number,
  life: require('../../assets/doors/life.webp') as number,
} as const;

export const headPicture = (art: HeadArt): SectionPicture => ({ source: HEAD_ART[art], shape: HEAD_ART_SHAPE });
export const doorPicture = (art: keyof typeof DOOR_ART, from?: number): SectionPicture => ({ source: DOOR_ART[art], shape: DOOR_SHAPE, from });
