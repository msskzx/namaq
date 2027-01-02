export const GUIDE_STEPS = {
  home: ['mushaf', 'section', 'search'],
  quran: ['ayah', 'recite', 'prophet', 'word', 'qiraat', 'similar', 'compare'],
  tarajim: ['person', 'story', 'battle', 'map', 'nasab', 'between', 'life'],
  hadith: ['short', 'find', 'adhkar'],
} as const;

export type GuideHub = keyof typeof GUIDE_STEPS;
export type GuideStepId = typeof GUIDE_STEPS[GuideHub][number];

const STEP_IDS: readonly unknown[] = Object.values(GUIDE_STEPS).flat();

export const isGuideHub = (value: unknown): value is GuideHub => typeof value === 'string' && Object.hasOwn(GUIDE_STEPS, value);
export const isGuideStep = (value: unknown): value is GuideStepId => STEP_IDS.includes(value);

const SHOWN_FIRST = 3;

export function stepsNear(steps: readonly GuideStepId[], done: readonly GuideStepId[]) {
  if (steps.length <= SHOWN_FIRST) return steps;
  const last = done.filter(step => steps.includes(step)).slice(-1);
  const left = steps.filter(step => !done.includes(step)).slice(0, SHOWN_FIRST - last.length);
  return steps.filter(step => last.includes(step) || left.includes(step));
}
