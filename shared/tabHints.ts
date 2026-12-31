export type TextHintId = 'read' | 'branches' | 'compare' | 'prophets' | 'utilities' | 'watch';
export type MoveHintId = 'sceneUp' | 'sceneTouch' | 'hold' | 'words' | 'twice' | 'lift' | 'fasila' | 'index' | 'settings' | 'paragraph' | 'babDown' | 'babNext';
export type HintId = TextHintId | MoveHintId;

export const HINT_IDS: HintId[] = ['read', 'branches', 'compare', 'prophets', 'utilities', 'watch', 'sceneUp', 'sceneTouch', 'hold', 'words', 'twice', 'lift', 'fasila', 'index', 'settings', 'paragraph', 'babDown', 'babNext'];

export const HINTS_SEEN = 'hints-seen';

export const HINTS: Record<TextHintId, { ar: string; en: string }> = {
  read: { ar: 'اضغط آية لتختارها، وأطل الضغط لتظهر أزرارها، واضغطها مرتين إن نسيتها.', en: 'Tap an ayah to select it, hold it for its buttons, and double-tap it if you forgot it.' },
  branches: { ar: 'اضغط فرعًا ليضيء طريقه وتظهر آيته، واضغط الشجرة مرتين لحفظها.', en: 'Tap a branch to light its path and show its ayah; double-tap the tree to save it.' },
  compare: { ar: 'اضغط كلمة ملوّنة لتضيء نظيرتها.', en: 'Tap a coloured word to light its match.' },
  prophets: { ar: 'اضغط دائرة لتقرأ آياتها في السورة.', en: 'Tap a dot to read its ayat in that surah.' },
  utilities: { ar: 'اسحب جانبًا أو اختر من الأعلى لتنتقل بين الأدوات.', en: 'Swipe sideways, or tap the top, to move between the tools.' },
  watch: { ar: 'اضغط مطولًا على الجانب للتسريع', en: 'Hold either side to speed up' },
};

export function hintOfPath(path: string): TextHintId | null {
  if (path === '/quran/read' || path.startsWith('/quran/read/')) return 'read';
  if (path === '/quran/branches' || path.startsWith('/quran/branches/')) return 'branches';
  if (path === '/quran/compare' || path.startsWith('/quran/compare/')) return 'compare';
  if (path.startsWith('/quran/prophets/')) return 'prophets';
  if (path === '/utilities') return 'utilities';
  return null;
}

export function parseHintsSeen(raw: string | null): HintId[] {
  try {
    const value: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(value) ? value.filter((item): item is HintId => HINT_IDS.includes(item as HintId)) : [];
  } catch { return []; }
}
