import type { ClipId } from './clips';

export type StageId = 'dig' | 'drop' | 'cover' | 'rain' | 'sprout' | 'palm' | 'pick' | 'done';
export type Stage = { id: StageId; says: readonly ClipId[]; by: 'hand' | 'itself' };

export const STAGES: readonly Stage[] = [
  { id: 'dig', says: ['dig'], by: 'hand' },
  { id: 'drop', says: ['drop'], by: 'hand' },
  { id: 'cover', says: ['cover'], by: 'hand' },
  { id: 'rain', says: ['rain'], by: 'itself' },
  { id: 'sprout', says: ['sprout'], by: 'itself' },
  { id: 'palm', says: ['palm-grew'], by: 'itself' },
  { id: 'pick', says: ['pick'], by: 'hand' },
  { id: 'done', says: ['praise', 'game-over'], by: 'itself' },
];

export const LAST_STAGE = STAGES.length - 1;
export const stageAt = (id: StageId) => STAGES.findIndex(stage => stage.id === id);

export const afterHand = (at: number, id: StageId) => (STAGES[at].id === id && STAGES[at].by === 'hand' ? at + 1 : at);
export const afterWait = (at: number, id: StageId) => (STAGES[at].id === id && STAGES[at].by === 'itself' && at < LAST_STAGE ? at + 1 : at);

export const DATES = 5;
