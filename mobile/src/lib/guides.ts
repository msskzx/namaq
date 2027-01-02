import { useSyncExternalStore } from 'react';
import { guidesClosed, stepsDone } from './settings';
import { doorPicture, headPicture, type SectionPicture } from '@/ui/sectionPicture';
import { GUIDE_STEPS, stepsNear, type GuideHub, type GuideStepId } from './guideSteps';

export const STEPS: Record<GuideStepId, { picture: SectionPicture; want: string; says: Record<string, string | readonly string[]>; arrived: string }> = {
  ayah: { picture: headPicture('ayat'), want: 'افهم آية', says: { quran: 'اضغط بطاقة «الآيات»', ayat: 'اختر أي سورة', 'ayat-surah': 'اختر أي آية', ayah: 'اضغط بطاقة «تفسيرها»' }, arrived: 'وصلت. هذا معنى الآية' },
  recite: { picture: headPicture('mushaf'), want: 'اختبر حفظك', says: { quran: 'اضغط هذه البطاقة لتفتح المصحف', read: ['اضغط «سمّع»', 'اقرأ من حفظك، ثم المس الصفحة لتظهر الآية'] }, arrived: 'وصلت. أكمل هكذا آية بعد آية' },
  word: { picture: headPicture('words'), want: 'اعرف معنى كلمة', says: { quran: 'اضغط بطاقة «غريب القرآن»', words: 'اختر أي كلمة' }, arrived: 'وصلت. هذا معناها ومواضعها' },
  person: { picture: doorPicture('people'), want: 'اقرأ عن شخص', says: { tarajim: 'اضغط بطاقة «كل التراجم»', people: 'اختر أي شخص' }, arrived: 'وصلت. هنا القصص والأخبار' },
  story: { picture: doorPicture('stories'), want: 'اقرأ قصة من السيرة', says: { tarajim: 'اضغط بطاقة «قصص السيرة»', stories: 'اختر أي بطاقة', 'story-chapter': 'اختر أي قصة' }, arrived: 'وصلت. اسحب جانبًا لتقرأ القصة التالية' },
  battle: { picture: doorPicture('battles'), want: 'اقرأ عن غزوة', says: { tarajim: 'اضغط بطاقة «الغزوات والمعارك»', battles: 'اختر أي غزوة' }, arrived: 'وصلت. هذه صفحتها' },
  map: { picture: doorPicture('map'), want: 'اعرف أين وقعت غزوة', says: { tarajim: 'اضغط بطاقة «الخريطة»', atlas: ['اضغط «الغزوات»', 'اضغط أي موضع على الخريطة'] }, arrived: 'وصلت. هنا وقعت. اضغط البطاقة لتقرأ عنها' },
  nasab: { picture: doorPicture('nasab'), want: 'اعرف أين يلتقي نسب شخصين', says: { tarajim: 'اضغط بطاقة «النسب»', nasab: ['أزل هذا الشخص لتختار غيره', 'أضف شخصًا لترى أين يلتقي نسبهما'] }, arrived: 'وصلت. يلتقي نسبهما عند أعلى اسم' },
  between: { picture: doorPicture('ties'), want: 'اعرف العلاقة بين شخصين', says: { tarajim: 'اضغط بطاقة «العلاقات»', between: ['أزل هذا الشخص لتختار غيره', 'أضف شخصًا'] }, arrived: 'وصلت. هذا ما يجمع بينهما' },
  life: { picture: doorPicture('life', 0.22), want: 'اقرأ أحداثًا اشترك فيها شخصان', says: { tarajim: 'اضغط بطاقة «حياتهم معًا»', life: ['أزل هذا الشخص لتختار غيره', 'أضف شخصًا', 'اختر سنة'] }, arrived: 'وصلت. هذا ما جرى فيها' },
  short: { picture: headPicture('forty'), want: 'اقرأ حديثًا قصيرًا', says: { hadith: 'اضغط بطاقة «الأربعون النووية»', 'hadith-book': 'اختر أي حديث' }, arrived: 'وصلت. اسحب جانبًا لتقرأ غيره' },
  find: { picture: headPicture('hadith'), want: 'ابحث عن حديث', says: { hadith: ['اكتب كلمة من الحديث', 'اختر أي حديث'] }, arrived: 'وصلت. هذا الحديث كاملًا' },
  adhkar: { picture: headPicture('adhkar'), want: 'اقرأ أذكار الصباح أو المساء', says: { hadith: 'اضغط بطاقة «الأذكار»', utilities: ['اختر أذكار الصباح أو المساء', 'اختر أي ذكر'], dhikr: 'اضغط الذكر كلما قلته' }, arrived: 'وصلت. هكذا تعدّ كل ذكر' },
};

let before: readonly GuideStepId[] | undefined;
const doneBefore = () => (before ??= stepsDone.get());

type Guiding = { step: GuideStepId | null; press: number; below?: number; arrived: string | null };
const NOWHERE: Guiding = { step: null, press: 0, arrived: null };
let guiding = NOWHERE;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const guide = (to: Guiding) => { guiding = to; listeners.forEach(listener => listener()); };

export const startStep = (step: GuideStepId) => guide({ ...NOWHERE, step });
export const leaveStep = () => { if (guiding !== NOWHERE) guide(NOWHERE); };
export const pointBelow = (below?: number) => { if (guiding.step) guide({ ...guiding, below }); };
export const notePress = (step: GuideStepId, press: number) => { if (guiding.step === step) guide({ ...guiding, press }); };

export const nextPress = ({ step, press }: Guiding, path: string) => {
  const says = step ? STEPS[step].says[path.slice(1)] : undefined;
  return typeof says === 'string' ? says : says?.[press];
};

let fresh = false;
export const takeFreshTick = () => { const was = fresh; fresh = false; return was; };

export function finishStep(step: GuideStepId, arrived = STEPS[step].arrived) {
  doneBefore();
  if (guiding.step === step) { fresh = true; guide({ ...NOWHERE, arrived }); }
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
  const steps: readonly GuideStepId[] = GUIDE_STEPS[hub];
  const left = steps.filter(step => !doneBefore().includes(step));
  return { done, near: stepsNear(steps, done), shown: !closed.includes(hub) && left.length > 0 };
}

const read = () => guiding;
export const useGuidance = () => useSyncExternalStore(subscribe, read, () => NOWHERE);

export const useGuiding = (step: GuideStepId) => useSyncExternalStore(subscribe, () => guiding.step === step, () => false);
