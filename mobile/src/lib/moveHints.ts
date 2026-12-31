import type { MoveHintId } from '@shared/tabHints';
import { hintShowings, hintsSeen } from './settings';

export type Move = 'up' | 'down' | 'side' | 'tap' | 'across' | 'hold' | 'words' | 'twice';

const SHOWINGS = 3;
const ONCE: readonly MoveHintId[] = ['settings', 'babDown', 'babNext'];

export const MOVE_HINTS: Record<MoveHintId, { move: Move; label?: string; spoken: string }> = {
  sceneUp: { move: 'up', spoken: 'مرّر الصفحة إلى الأعلى لتقرأ ما بعدها.' },
  sceneTouch: { move: 'across', label: 'حرّك الصورة بإصبعك', spoken: 'حرّك إصبعك جانبًا على الصورة لتتحرك معه.' },
  hold: { move: 'hold', label: 'أطِل الضغط', spoken: 'أطِل الضغط على الآية لتظهر أزرارها.' },
  words: { move: 'words', label: 'أطِل الضغط ثم اسحب', spoken: 'أطِل الضغط على كلمة ثم اسحب لتختار ما بعدها.' },
  twice: { move: 'twice', label: 'اضغط مرتين لعلامة «نسيت»', spoken: 'اضغط الآية مرتين لتضع عليها علامة «نسيت».' },
  lift: { move: 'up', label: 'اختر آية ثم اسحب لأعلى لحفظها', spoken: 'اختر آية ثم اسحب الصفحة إلى الأعلى لتحفظها.' },
  fasila: { move: 'up', label: 'اسحب لأعلى لنقل الفاصلة', spoken: 'اسحب الصفحة إلى الأعلى لتنقل الفاصلة إليها.' },
  index: { move: 'down', label: 'اسحب لأسفل', spoken: 'اسحب الصفحة إلى الأسفل ليظهر الفهرس.' },
  settings: { move: 'tap', label: 'طريقة استخدام المصحف في الإعدادات', spoken: 'طريقة استخدام المصحف في إعداداته.' },
  paragraph: { move: 'hold', label: 'أطِل الضغط', spoken: 'أطِل الضغط على الفقرة لتظهر أزرارها.' },
  babDown: { move: 'up', label: 'اسحب لأعلى للحديث التالي', spoken: 'اسحب الصفحة إلى الأعلى للحديث التالي.' },
  babNext: { move: 'side', label: 'اسحب يمينًا للباب التالي', spoken: 'اسحب الصفحة إلى اليمين للباب التالي.' },
};

export const hintDue = (id: MoveHintId) => !hintsSeen.get().includes(id) && (hintShowings.get()[id] ?? 0) < (ONCE.includes(id) ? 1 : SHOWINGS);

export const countShowing = (id: MoveHintId) => hintShowings.set({ ...hintShowings.get(), [id]: (hintShowings.get()[id] ?? 0) + 1 });

export const gestureDone = (id: MoveHintId) => { if (!hintsSeen.get().includes(id)) hintsSeen.set([...hintsSeen.get(), id]); };

export const replayHints = () => { hintsSeen.set([]); hintShowings.set({}); };
