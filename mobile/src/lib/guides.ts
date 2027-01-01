import { useSyncExternalStore } from 'react';
import { guidesClosed, stepsDone } from './settings';
import { GUIDE_STEPS, type GuideHub, type GuideStepId } from './guideSteps';

const SECOND = ' second';

export const STEPS: Record<GuideStepId, { want: string; says: Record<string, string>; arrived: string }> = {
  ayah: { want: 'افهم آية', says: { '/quran': 'اضغط بطاقة «الآيات»', '/ayat': 'اختر أي سورة', '/ayat-surah': 'اختر أي آية' }, arrived: 'وصلت. معناها في «تفسيرها»' },
  recite: { want: 'اختبر حفظك', says: { '/quran': 'اضغط هذه البطاقة لتفتح المصحف', '/read': 'اضغط «سمّع»' }, arrived: 'وصلت. اقرأ من حفظك، ثم أظهر الآية' },
  word: { want: 'اعرف معنى كلمة', says: { '/quran': 'اضغط بطاقة «غريب القرآن»', '/words': 'اختر أي كلمة' }, arrived: 'وصلت. هذا معناها ومواضعها' },
  person: { want: 'اقرأ عن شخص', says: { '/tarajim': 'اضغط بطاقة «كل التراجم»', '/people': 'اختر أي شخص' }, arrived: 'وصلت. هنا القصص والأخبار' },
  battle: { want: 'اقرأ عن غزوة', says: { '/tarajim': 'اضغط بطاقة «الغزوات والمعارك»', '/atlas': 'اضغط «الغزوات»', [`/atlas${SECOND}`]: 'اختر أي غزوة' }, arrived: 'وصلت. اقرأ هنا ما جرى فيها' },
  between: { want: 'اعرف ما يجمع بين شخصين', says: { '/tarajim': 'اضغط بطاقة «العلاقات»', '/between': 'أضف شخصًا', [`/between${SECOND}`]: 'أضف شخصًا آخر' }, arrived: 'وصلت. هذا ما يجمع بينهما' },
  short: { want: 'اقرأ حديثًا قصيرًا', says: { '/hadith': 'اضغط بطاقة «الأربعون النووية»', '/hadith-book': 'اختر أي حديث' }, arrived: 'وصلت. اسحب جانبًا لتقرأ غيره' },
  find: { want: 'ابحث عن حديث', says: { '/hadith': 'اكتب كلمة من الحديث' }, arrived: 'وصلت. اختر الحديث لتقرأه كاملًا' },
  adhkar: { want: 'اقرأ أذكار الصباح أو المساء', says: { '/hadith': 'اضغط بطاقة «الأذكار»', '/utilities': 'اختر أذكار الصباح أو المساء' }, arrived: 'وصلت. اختر أي ذكر لتقرأه' },
};

const allDone = (hub: GuideHub, done: readonly GuideStepId[]) => GUIDE_STEPS[hub].every(step => done.includes(step));

let before: readonly GuideStepId[] | undefined;
const doneBefore = () => (before ??= stepsDone.get());

type Guiding = { step: GuideStepId | null; second: boolean; below?: number; arrived: GuideStepId | null };
const NOWHERE: Guiding = { step: null, second: false, arrived: null };
let guiding = NOWHERE;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const guide = (to: Guiding) => { guiding = to; listeners.forEach(listener => listener()); };

export const startStep = (step: GuideStepId) => guide({ ...NOWHERE, step });
export const leaveStep = () => { if (guiding !== NOWHERE) guide(NOWHERE); };
export const pointBelow = (below?: number) => { if (guiding.step) guide({ ...guiding, below }); };
export const noteSecondPress = (step: GuideStepId, second: boolean) => { if (guiding.step === step) guide({ ...guiding, second }); };

export const nextPress = ({ step, second }: Guiding, path: string) => (step ? STEPS[step].says[second ? `${path}${SECOND}` : path] : undefined);

let fresh = false;
export const takeFreshTick = () => { const was = fresh; fresh = false; return was; };

export function finishStep(step: GuideStepId) {
  doneBefore();
  if (guiding.step === step) { fresh = true; guide({ ...NOWHERE, arrived: step, below: step === 'find' ? guiding.below : undefined }); }
  if (!stepsDone.get().includes(step)) stepsDone.set([...stepsDone.get(), step]);
}

export const closeGuide = (hub: GuideHub) => { leaveStep(); guidesClosed.set([...guidesClosed.get(), hub]); };

export const replayGuides = () => {
  before = [];
  leaveStep();
  stepsDone.set([]);
  guidesClosed.set([]);
};

export function useGuide(hub: GuideHub) {
  const [done] = stepsDone.use();
  const [closed] = guidesClosed.use();
  return { done, shown: !closed.includes(hub) && !allDone(hub, doneBefore()) };
}

const read = () => guiding;
export const useGuidance = () => useSyncExternalStore(subscribe, read, () => NOWHERE);

export const useGuiding = (step: GuideStepId) => useSyncExternalStore(subscribe, () => guiding.step === step, () => false);
