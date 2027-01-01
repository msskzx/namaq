export const GUIDE_STEPS = {
  quran: ['ayah', 'recite', 'word'],
  tarajim: ['person', 'story', 'battle', 'map', 'nasab', 'between', 'life'],
  hadith: ['short', 'find', 'adhkar'],
} as const;

export type GuideHub = keyof typeof GUIDE_STEPS;
export type GuideStepId = typeof GUIDE_STEPS[GuideHub][number];

const STEP_IDS: readonly unknown[] = Object.values(GUIDE_STEPS).flat();

export const isGuideHub = (value: unknown): value is GuideHub => typeof value === 'string' && Object.hasOwn(GUIDE_STEPS, value);
export const isGuideStep = (value: unknown): value is GuideStepId => STEP_IDS.includes(value);
