import { normalizeWord } from './normalize';
import { bare } from './quranText/ayahWords';

// see docs/adr/0037-one-rule-colours-words-the-ayat-share.md
export type Likeness = 'exact' | 'written' | 'root';

const JOINED_TANWEEN: Record<string, string> = { '\u0657': '\u064B', '\u065E': '\u064C', '\u0656': '\u064D' };
const writings = new Map<string, string>();
const WRITINGS_MAX = 60_000;

export function writing(word: string): string {
  let value = writings.get(word);
  if (value === undefined) {
    if (writings.size >= WRITINGS_MAX) writings.clear();
    writings.set(word, (value = writingUncached(word)));
  }
  return value;
}

const writingUncached = (word: string) => bare(word).replace(/[ـ⁠]/g, '').replace(/[\u0656\u0657\u065E]/g, sign => JOINED_TANWEEN[sign]).normalize('NFC');

export function likeness(words: string[]): Likeness {
  const written = words.map(writing);
  if (written.every(word => word === written[0])) return 'exact';
  const letters = words.map(normalizeWord);
  return letters.every(word => word === letters[0]) ? 'written' : 'root';
}

export const MARK_MODES = ['kinds', 'one', 'none'] as const;
export type MarkMode = (typeof MARK_MODES)[number];
export const isMarkMode = (value: unknown): value is MarkMode => MARK_MODES.includes(value as MarkMode);

export function markTones<T>(mode: MarkMode, tones: Record<Likeness, T>): Partial<Record<Likeness, T>> {
  if (mode === 'none') return {};
  return mode === 'one' ? { exact: tones.exact, written: tones.exact, root: tones.exact } : tones;
}

export const MARK_LEGEND: { kind: Likeness | 'plain'; word: string; ar: string; en: string }[] = [
  { kind: 'exact', word: 'ٱلْكِتَٰبَ', ar: 'الكلمة نفسها بضبطها في كل الآيات', en: 'The same word, written alike in every ayah' },
  { kind: 'written', word: 'لَعْنَةُ', ar: 'الحروف نفسها بضبط مختلف: إعراب أو همز الألف أو إدغام («الإدغام وتركه»)', en: 'The same letters written differently: case ending, an alif\'s hamza or idgham (al-idgham wa tarkuh)' },
  { kind: 'root', word: 'يُؤْمِنُونَ', ar: 'نفس اللفظ أو الجذر بصيغة أخرى («الجمع والإفراد»، «إبدال كلمة بأخرى»)', en: 'The same lemma or root in another form (al-jam‘ wa al-ifrad, ibdal kalima)' },
  { kind: 'plain', word: 'وَسَوَآءٌ', ar: 'كلمة في آية دون أخرى («الزيادة والنقصان»)', en: 'A word only some ayat have (al-ziyada wa al-nuqsan)' },
];
export const LEGEND_SOURCE = { ar: 'أسماء الأنواع من «البرهان في علوم القرآن» للزركشي.', en: 'Names of the kinds from al-Zarkashi’s al-Burhan fi ‘Ulum al-Qur’an.' };

export const MARK_MODE_NAMES: Record<MarkMode, { ar: string; en: string }> = {
  kinds: { ar: 'حسب النوع', en: 'By kind' },
  one: { ar: 'لون واحد', en: 'One colour' },
  none: { ar: 'بلا ألوان', en: 'None' },
};
export const MARK_SETTING_LABEL = { ar: 'ألوان الكلمات المشتركة', en: 'Colours of shared words' };

export const LIKENESS_TITLE: Record<Likeness, { ar: string; en: string }> = {
  exact: { ar: 'نفس الكلمة', en: 'Same word' },
  written: { ar: 'الحروف نفسها بضبط مختلف', en: 'Same letters, written differently' },
  root: { ar: 'نفس اللفظ أو الجذر', en: 'Same lemma or root' },
};

const CHANGED_SHORT = 'تغيّر ضبطها أو صيغتها';
export const LIKENESS_SHORT: Record<Likeness, string> = { exact: 'مطابقة تمامًا', written: CHANGED_SHORT, root: CHANGED_SHORT };
export const SHARED_SHORT = 'كلمة مشتركة';

const LIKENESS_ORDER: Likeness[] = ['exact', 'written', 'root'];
export const likenessesIn = (kinds: Iterable<Likeness | undefined>): Likeness[] => {
  const found = new Set(kinds);
  return LIKENESS_ORDER.filter(kind => found.has(kind));
};
