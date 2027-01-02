import { describe, expect, it } from 'vitest';
import { GUIDE_STEPS, stepsNear } from './guideSteps';

describe('the steps a folded list shows', () => {
  const steps = GUIDE_STEPS.tarajim;

  it('starts with the first three', () => {
    expect(stepsNear(steps, [])).toEqual(['person', 'story', 'battle']);
  });

  it('keeps the step done last beside the next two', () => {
    expect(stepsNear(steps, ['person', 'story', 'battle'])).toEqual(['battle', 'map', 'nasab']);
    expect(stepsNear(steps, ['life'])).toEqual(['person', 'story', 'life']);
  });

  it('does not count what was done in another tab', () => {
    expect(stepsNear(steps, ['person', 'ayah'])).toEqual(['person', 'story', 'battle']);
  });

  it('shows a short list whole', () => {
    expect(stepsNear(GUIDE_STEPS.hadith, ['ayah', 'word'])).toEqual(GUIDE_STEPS.hadith);
  });
});
