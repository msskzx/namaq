import type { MoveHintId } from '@shared/tabHints';
import { hintShowings, hintsSeen } from './settings';

export type Move = 'up' | 'down' | 'tap' | 'across' | 'hold' | 'words' | 'twice';

const SHOWINGS = 3;
const POINTINGS = 1;

export const MOVE_HINTS: Record<MoveHintId, { move: Move; label: string; spoken: string }> = {
  sceneUp: { move: 'up', label: 'اسحب لأعلى', spoken: 'مرّر الصفحة إلى الأعلى لتقرأ ما بعدها.' },
  sceneTouch: { move: 'across', label: 'حرّك الصورة بإصبعك', spoken: 'حرّك إصبعك جانبًا على الصورة لتتحرك معه.' },
  hold: { move: 'hold', label: 'أطِل الضغط', spoken: 'أطِل الضغط على الآية لتظهر أزرارها.' },
  words: { move: 'words', label: 'أطِل الضغط ثم اسحب', spoken: 'أطِل الضغط على كلمة ثم اسحب لتختار ما بعدها.' },
  twice: { move: 'twice', label: 'اضغط مرتين للحفظ', spoken: 'اضغط الآية مرتين لحفظها.' },
  fasila: { move: 'up', label: 'اسحب لأعلى لنقل الفاصلة', spoken: 'اسحب الصفحة إلى الأعلى لتنقل الفاصلة إليها.' },
  index: { move: 'down', label: 'اسحب لأسفل', spoken: 'اسحب الصفحة إلى الأسفل ليظهر الفهرس.' },
  settings: { move: 'tap', label: 'طريقة استخدام المصحف في الإعدادات', spoken: 'طريقة استخدام المصحف في إعداداته.' },
  paragraph: { move: 'hold', label: 'أطِل الضغط', spoken: 'أطِل الضغط على الفقرة لتظهر أزرارها.' },
};

export const hintDue = (id: MoveHintId) => !hintsSeen.get().includes(id) && (hintShowings.get()[id] ?? 0) < (id === 'settings' ? POINTINGS : SHOWINGS);

export const countShowing = (id: MoveHintId) => hintShowings.set({ ...hintShowings.get(), [id]: (hintShowings.get()[id] ?? 0) + 1 });

export const gestureDone = (id: MoveHintId) => { if (!hintsSeen.get().includes(id)) hintsSeen.set([...hintsSeen.get(), id]); };

export const replayHints = () => { hintsSeen.set([]); hintShowings.set({}); };
