export const UMAR_KEY = 'umar';
export const UMAR_NAME = 'عُمَرُ بنُ الخَطَّابِ';
export const UMAR_HADITH = { book: 'bukhari', n: 3685, opens: 'وُضِعَ عُمَرُ' } as const;

export const RECORDING_START = 1.85;

export type Spoken = readonly [text: string, at: number];

export const SPOKEN: readonly Spoken[] = [
  ['عُمَرُ', 2.1], ['بنُ', 2.7], ['الخَطَّابِ', 2.92], ['بنِ', 3.56], ['نُفَيْلِ', 3.76], ['بنِ', 4.24], ['عَبْدِ', 4.46], ['العُزَّى', 4.72],
  ['بنِ', 5.2], ['رِيَاحِ', 5.38], ['بنِ', 5.84], ['عَبْدِ', 6.06], ['اللهِ', 6.38], ['بنِ', 6.7], ['قُرْطِ', 6.94], ['بنِ', 7.26], ['رَزَاحِ', 7.52],
  ['بنِ', 8.1], ['عَدِيِّ', 8.3], ['بنِ', 8.72], ['كَعْبِ', 9.08], ['بنِ', 9.36], ['لُؤَيِّ', 9.62], ['بنِ', 9.72], ['غَالِبِ', 9.84],
  ['بنِ', 10.72], ['فِهْرِ', 10.94], ['بنِ', 11.32], ['مَالِكِ', 11.48], ['بنِ', 11.94], ['النَّضْرِ', 12.14], ['بنِ', 12.56], ['كِنَانَةَ', 12.78],
  ['بنِ', 13.34], ['خُزَيْمَةَ', 13.54], ['بنِ', 14.1], ['مُدْرِكَةَ', 14.28], ['بنِ', 14.86], ['إِلْيَاسَ', 15.04], ['بنِ', 15.54], ['مُضَرَ', 15.8],
  ['بنِ', 16.11], ['نِزَارِ', 16.42], ['بنِ', 16.88], ['مَعَدِّ', 17.14], ['بنِ', 17.5], ['عَدْنَانَ', 17.72],
  ['القُرَشِيُّ', 18.82], ['العَدَوِيُّ', 19.68], ['أَبُو', 20.36], ['حَفْصٍ', 21.02],
  ['صَاحِبُ', 21.48], ['رَسُولِ', 22.22], ['اللهِ', 22.62], ['ﷺ', 22.92], ['خَلِيفَةُ', 24.58],
];

const SON = new Set(['بنُ', 'بنِ']);
const SECOND_WORD = new Set(['العُزَّى', 'اللهِ']);
const NASAB_END = SPOKEN.findIndex(([text]) => text === 'القُرَشِيُّ');

export type NasabName = { text: string; at: number; son?: Spoken; accent: boolean };

export function nasab(): NasabName[] {
  const names: NasabName[] = [];
  let son: Spoken | undefined;
  for (const word of SPOKEN.slice(0, NASAB_END)) {
    const [text, at] = word;
    if (SON.has(text)) son = word;
    else if (SECOND_WORD.has(text) && names.length && !son) names[names.length - 1].text += ` ${text}`;
    else {
      names.push({ text, at, ...(son ? { son } : {}), accent: false });
      son = undefined;
    }
  }
  for (const name of names) name.accent = name.text === 'عُمَرُ' || name.text === 'كَعْبِ';
  return names;
}

export const spokenAt = (text: string, after = 0): number => {
  const found = SPOKEN.find(([word, at]) => word === text && at >= after);
  if (!found) throw new Error(`«${text}» is not spoken in the Umar scene`);
  return found[1];
};

export const MEETS = ['يلتقي نسبه بنسب', 'رسول الله ﷺ في كعب'] as const;
export const MEETS_AT = 'كَعْبِ';
export const NARRATOR = 'عَنِ ابْنِ عَبَّاسٍ رَضِيَ اللهُ عَنْهُمَا قَالَ:';
export const KUNYA_LABEL = 'كُنْيَتُهُ';
export const NASAB_LABEL = 'نَسَبُهُ';
export const ROOTS = 'عَدِيِّ';

export const RADI = '﵁';

export const PROPHET_NASAB = ['رَسُولُ اللهِ ﷺ', 'عَبْدِ اللهِ', 'عَبْدِ المُطَّلِبِ', 'هَاشِمِ', 'عَبْدِ مَنَافِ', 'قُصَيِّ', 'كِلاَبِ', 'مُرَّةَ'] as const;
export const PROPHET_FIRST = 18.7;
export const PROPHET_STAGGER = 0.08;

export const FILM_AT = { family: 19.4, qurashi: 19.4, rootsLit: 19.5, adawi: spokenAt('العَدَوِيُّ'), kunya: spokenAt('أَبُو'), abu: spokenAt('أَبُو'), hafs: spokenAt('حَفْصٍ'), companion: spokenAt('صَاحِبُ') } as const;

export const UMAR_REFS = {
  nasab: 'سير أعلام النبلاء ٤/١٢٤، ٤/٥، ٦/٣٣٢ · زاد المعاد ١/١٠٤',
  kunya: 'سير أعلام النبلاء ٣/٧١',
  companion: 'صحيح البخاري ٣٦٨٥',
} as const;

export const TITLE = ['صَاحِبُ', 'رَسُولِ', 'اللهِ', 'ﷺ'] as const;

export const ROUND_END = spokenAt('خَلِيفَةُ');
export const PAGE_STARTS = { family: FILM_AT.family, kunya: FILM_AT.kunya, companion: FILM_AT.companion } as const;
export const UMAR_PAGES = [
  { name: NASAB_LABEL, from: 0, to: PAGE_STARTS.family },
  { name: 'القُرَشِيُّ العَدَوِيُّ', from: PAGE_STARTS.family, to: PAGE_STARTS.kunya },
  { name: 'أَبُو حَفْصٍ', from: PAGE_STARTS.kunya, to: PAGE_STARTS.companion },
  { name: TITLE.join(' '), from: PAGE_STARTS.companion, to: ROUND_END + 0.5 },
] as const;

export const NARRATOR_AT = PAGE_STARTS.companion + 0.27;
const FIRST_PHRASE = NARRATOR_AT + 0.2;
const LAST_PHRASE = ROUND_END - 0.5;
export const phraseAt = (phrase: number, phrases: number) => FIRST_PHRASE + (phrases > 1 ? (phrase * (LAST_PHRASE - FIRST_PHRASE)) / (phrases - 1) : 0);
