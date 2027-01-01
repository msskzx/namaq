import type { GuideStepId } from '../guideSteps';
import { notePress, useGuiding } from '../guides';
import { useOnChange } from './useOnChange';

export function useGuidePress(step: GuideStepId, press: number) {
  const guiding = useGuiding(step);
  useOnChange([guiding, press], () => notePress(step, press));
  return guiding;
}
