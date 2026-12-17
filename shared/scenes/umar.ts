export const UMAR_KEY = 'umar';
export const UMAR_NAME = 'عُمَرُ بنُ الخَطَّابِ';

export type UmarText = { book: 'bukhari' | 'tirmidhi' | 'siyar'; n: number; opens: string; ends?: string; umar?: string; red?: string };

export const UMAR_TEXTS = {
  companion: { book: 'bukhari', n: 3685, opens: 'وُضِعَ عُمَرُ', umar: 'عُمَرُ' },
  zuhri: { book: 'siyar', n: 79, opens: 'وقال الزهري', ends: 'المغيرة بن شعبة.', umar: 'عمر' },
  rashidun: { book: 'tirmidhi', n: 2676, opens: 'وَعَظَنَا', ends: '»', red: 'الخلفاء الراشدين المهديين' },
  ashara: { book: 'tirmidhi', n: 3748, opens: 'أَنَّ رَسُولَ اللَّهِ ﷺ قَالَ', ends: 'نَشَدْتُمُونِي بِاللَّهِ، أَبُو الأَعْوَرِ فِي الجَنَّةِ', umar: 'وَعُمَرُ' },
  mahbub: { book: 'bukhari', n: 3662, opens: 'أَنَّ النَّبِيَّ', umar: 'عُمَرُ' },
} as const satisfies Record<string, UmarText>;

export type UmarTextKey = keyof typeof UMAR_TEXTS;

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
  ['خَلِيفَتِهِ', 25.32], ['وَأَوَّلُ', 26.22], ['مَنْ', 27.06], ['سُمِّيَ', 27.24], ['أَمِيرَ', 27.82], ['المُؤْمِنِينَ', 28.18],
  ['وَأَحَدُ', 28.9], ['الأَرْبَعَةِ', 29.6], ['الرَّاشِدِينَ', 30.22], ['وَأَحَدُ', 30.88], ['العَشَرَةِ', 31.68], ['المُبَشَّرِينَ', 32.3],
  ['وَأَحَدُ', 33.5], ['المَحْبُوبِينَ', 33.78], ['إِلَى', 34.52], ['رَسُولِ', 34.74], ['اللهِ', 35.2], ['ﷺ', 35.46],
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
  for (const name of names) name.accent = name.text === 'عُمَرُ';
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

export const PROPHET_NASAB = ['مُحَمَّدٌ رَسُولُ اللهِ ﷺ', 'عَبْدِ اللهِ', 'عَبْدِ المُطَّلِبِ', 'هَاشِمِ', 'عَبْدِ مَنَافِ', 'قُصَيِّ', 'كِلاَبِ', 'مُرَّةَ'] as const;
export const PROPHET_FIRST = spokenAt('كَعْبِ');
export const PROPHET_STAGGER = 0.08;

export const FILM_AT = { family: spokenAt('القُرَشِيُّ'), qurashi: spokenAt('القُرَشِيُّ'), rootsLit: spokenAt('القُرَشِيُّ') + 0.1, adawi: spokenAt('العَدَوِيُّ'), kunya: spokenAt('أَبُو'), abu: spokenAt('أَبُو'), hafs: spokenAt('حَفْصٍ'), companion: spokenAt('صَاحِبُ') } as const;

export const UMAR_REFS = {
  nasab: 'سير أعلام النبلاء ٤/١٢٤، ٤/٥، ٦/٣٣٢ · زاد المعاد ١/١٠٤',
  kunya: 'سير أعلام النبلاء ٣/٧١',
  companion: 'صحيح البخاري ٣٦٨٥',
} as const;

export const TITLE = ['صَاحِبُ', 'رَسُولِ', 'اللهِ', 'ﷺ'] as const;

export const ROUND_END = spokenAt('خَلِيفَةُ');
export const SPEECH_END = 37.1;

export const LATER = [
  { key: 'khalifa', title: ['خَلِيفَةُ', 'خَلِيفَتِهِ'], ref: 'سير أعلام النبلاء ٣/٧٩' },
  { key: 'amir', title: ['وَأَوَّلُ', 'مَنْ', 'سُمِّيَ', 'أَمِيرَ', 'المُؤْمِنِينَ'], ref: 'سير أعلام النبلاء ٣/٧٩' },
  { key: 'rashidun', title: ['وَأَحَدُ', 'الأَرْبَعَةِ', 'الرَّاشِدِينَ'], ref: 'سنن الترمذي ٢٦٧٦، وقال: حسن صحيح', narrator: 'عَنِ العِرْبَاضِ بْنِ سَارِيَةَ رَضِيَ اللهُ عَنْهُ قَالَ:' },
  { key: 'ashara', title: ['وَأَحَدُ', 'العَشَرَةِ', 'المُبَشَّرِينَ'], ref: 'سنن الترمذي ٣٧٤٨', narrator: 'عَنْ سَعِيدِ بْنِ زَيْدٍ رَضِيَ اللهُ عَنْهُ' },
  { key: 'mahbub', title: ['وَأَحَدُ', 'المَحْبُوبِينَ', 'إِلَى', 'رَسُولِ', 'اللهِ', 'ﷺ'], ref: 'صحيح البخاري ٣٦٦٢', narrator: 'عَنْ عَمْرِو بْنِ العَاصِ رَضِيَ اللهُ عَنْهُ' },
] as const;

export type LaterKey = (typeof LATER)[number]['key'];

const titleTimes = () => {
  let after = ROUND_END;
  return LATER.map(page => page.title.map(word => { after = spokenAt(word, after); return after; }));
};
export const LATER_AT = titleTimes();

export const KHALIFA_PERSONS = { umar: 'عُمَرُ', abuBakr: 'أَبُو بَكْرٍ الصِّدِّيقُ', abuBakrRadi: 'رَضِيَ اللهُ عَنْهُ', rasul: 'رَسُولِ اللهِ ﷺ' } as const;
export const KHALIFA_PIECES = ['خَلِيفَةُ', 'خَلِيفَتِـ', 'ـهِ'] as const;
export const AMIR_LINES = [['وَأَوَّلُ', 'مَنْ', 'سُمِّيَ'], ['أَمِيرَ', 'المُؤْمِنِينَ']] as const;

export const TEN = [['أَبُو بَكْرٍ', 'عُمَرُ', 'عُثْمَانُ', 'عَلِيٌّ'], ['الزُّبَيْرُ', 'طَلْحَةُ', 'عَبْدُ الرَّحْمَنِ'], ['أَبُو عُبَيْدَةَ', 'سَعْدُ بْنُ أَبِي وَقَّاصٍ'], ['سَعِيدُ بْنُ زَيْدٍ']] as const;
export const FOUR = TEN[0].length;
export const CREDIT = 'بصوت محمد خطاب';
export const TEXT_FROM = 'النص من كلام الشيخ سعيد الكملي، مجالس الموطأ ٢٤';

export const PAGE_STARTS = { family: FILM_AT.family, kunya: FILM_AT.kunya, companion: FILM_AT.companion } as const;
export const SCENE_END = SPEECH_END + 3.2;

export const HOLD = 1.5;
const HOLD_LEAD = 0.15;
export const HOLD_BEFORE = ['ashara', 'mahbub'] as const satisfies readonly LaterKey[];
export const HOLD_AT = HOLD_BEFORE.map(key => LATER_AT[LATER.findIndex(page => page.key === key)][0] - HOLD_LEAD);
export const filmTime = (at: number, hold = HOLD) => at + hold * HOLD_AT.filter(start => at >= start).length;
export const holdEnd = (i: number, hold = HOLD) => HOLD_AT[i] + hold * (i + 1);
export const FILM_LENGTH = filmTime(SCENE_END) - RECORDING_START;
export const holdAudioFilter = (hold = HOLD) => {
  const cuts = [RECORDING_START, ...HOLD_AT, SCENE_END];
  const parts = cuts.slice(0, -1).map((from, i) => `[0:a]atrim=${from.toFixed(3)}:${cuts[i + 1].toFixed(3)},asetpts=PTS-STARTPTS[a${i}]`);
  const gaps = HOLD_AT.map((_, i) => `anullsrc=r=48000:cl=stereo,atrim=0:${hold.toFixed(3)}[s${i}]`);
  const order = cuts.slice(0, -1).flatMap((_, i) => i < HOLD_AT.length ? [`[a${i}]`, `[s${i}]`] : [`[a${i}]`]);
  return [...parts, ...gaps, `${order.join('')}concat=n=${order.length}:v=0:a=1[out]`].join(';');
};
const laterPages = LATER.map((page, i) => ({ name: page.title.join(' '), from: LATER_AT[i][0], to: i + 1 < LATER.length ? LATER_AT[i + 1][0] : SCENE_END }));
export const UMAR_PAGES = [
  { name: NASAB_LABEL, from: 0, to: PAGE_STARTS.family },
  { name: 'القُرَشِيُّ العَدَوِيُّ', from: PAGE_STARTS.family, to: PAGE_STARTS.kunya },
  { name: 'أَبُو حَفْصٍ', from: PAGE_STARTS.kunya, to: PAGE_STARTS.companion },
  { name: TITLE.join(' '), from: PAGE_STARTS.companion, to: laterPages[0].from },
  ...laterPages,
];

export const NARRATOR_AT = PAGE_STARTS.companion + 0.27;
const FIRST_PHRASE = NARRATOR_AT + 0.2;
const LAST_PHRASE = ROUND_END - 0.5;
export const phraseAt = (phrase: number, phrases: number) => FIRST_PHRASE + (phrases > 1 ? (phrase * (LAST_PHRASE - FIRST_PHRASE)) / (phrases - 1) : 0);
export const spread = (k: number, count: number, from: number, to: number) => from + (count > 1 ? (k * (to - from)) / (count - 1) : 0);
