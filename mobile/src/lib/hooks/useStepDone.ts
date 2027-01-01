import type { GuideStepId } from '../guideSteps';
import { finishStep } from '../guides';
import { useOnChange } from './useOnChange';

export const useStepDone = (step: GuideStepId, done: boolean, arrived?: string) => useOnChange([step, done], () => { if (done) finishStep(step, arrived); });
