import type { SceneSource } from './sceneSlice';
import { KHALIFA_PERSONS, PROPHET_NASAB, siyarLine, type SiyarPage } from './umar';

export const CALIPH_TEXTS = {
  cave: { book: 'bukhari', n: 3653, opens: 'عَنْ أَبِي بَكْرٍ' },
  uhud: { book: 'bukhari', n: 3675, opens: 'أَنَّ النَّبِيَّ' },
  doors: { book: 'bukhari', n: 466, opens: 'خَطَبَ النَّبِيُّ' },
  nurayn: { book: 'siyar', n: 149, opens: 'أحد السابقين الأولين', ends: 'وزوج الابنتين.' },
  rumah: { book: 'bukhari', n: 2778, opens: 'أَنَّ عُثْمَانَ' },
  gate: { book: 'bukhari', n: 3695, opens: 'عَنْ أَبِي مُوسَى' },
  afaq: { book: 'bukhari', n: 4987, opens: 'أَنَّ حُذَيْفَةَ' },
  masjid: { book: 'bukhari', n: 441, opens: 'جَاءَ رَسُولُ اللهِ' },
  rayah: { book: 'bukhari', n: 4210, opens: 'أَنَّ رَسُولَ اللهِ' },
  tabuk: { book: 'bukhari', n: 4416, opens: 'أَنَّ رَسُولَ اللهِ' },
  habbah: { book: 'muslim', n: 78, opens: 'قَالَ عَلِيٌّ', ends: 'ولا يبغضني إلا منافق".' },
} as const satisfies Record<string, SceneSource>;

export type CaliphTextKey = keyof typeof CALIPH_TEXTS;
export const CALIPH_TEXT_KEYS = Object.keys(CALIPH_TEXTS) as CaliphTextKey[];

export type Cue = string | readonly [words: string, nth: number];
export type CaliphPage = { text: CaliphTextKey; title: string; ayah?: { key: string; words: string }; ref: string; note?: { words: string; with: string }; cues: Readonly<Record<string, Cue>> };
export type CaliphKey = 'abu-bakr' | 'uthman' | 'ali';
export type Caliph = { key: CaliphKey; name: string; kunya?: string; about: string; nasab: readonly string[]; siyar: readonly SiyarPage[]; pages: readonly CaliphPage[] };

const COLUMN = { murrah: 'مُرَّةَ', manaf: 'عَبْدِ مَنَافِ', muttalib: 'عَبْدِ المُطَّلِبِ' } as const;
const FOR_THE_PROPHETS_COLUMN: readonly SiyarPage[] = [[1, 29], [6, 332]];

export const CALIPHS: readonly Caliph[] = [
  {
    key: 'abu-bakr', name: KHALIFA_PERSONS.abuBakr, kunya: 'أَبُو بَكْرٍ', about: 'الغار، وأُحد، وبابه في المسجد',
    nasab: ['عَبْدُ اللهِ', 'أَبِي قُحَافَةَ', 'عَامِرِ', 'عَمْرِو', 'كَعْبِ', 'سَعْدِ', 'تَيْمِ', COLUMN.murrah], siyar: [[4, 144], [5, 135], [5, 287], ...FOR_THE_PROPHETS_COLUMN],
    pages: [
      { text: 'cave', title: 'ثَانِيَ ٱثۡنَيۡنِ إِذۡ هُمَا فِي ٱلۡغَارِ', ayah: { key: '9:40', words: 'ثَانِيَ ٱثۡنَيۡنِ إِذۡ هُمَا فِي ٱلۡغَارِ' }, ref: 'صحيح البخاري ٣٦٥٣',
        cues: { feet: 'لَوْ أَنَّ أَحَدَهُمْ', dawn: 'فَقَالَ: مَا ظَنُّكَ', third: 'اللهُ ثَالِثُهُمَا' } },
      { text: 'uhud', title: 'نَبِيٌّ وَصِدِّيقٌ وَشَهِيدَانِ', ref: 'صحيح البخاري ٣٦٧٥', cues: { shake: 'فَرَجَفَ بِهِمْ', still: 'اثْبُتْ أُحُدُ', bright: 'فَإِنَّمَا عَلَيْكَ' } },
      { text: 'doors', title: 'إِلَّا بَابُ أَبِي بَكْرٍ', ref: 'صحيح البخاري ٤٦٦', cues: { shut: 'إِلَّا سُدَّ', his: 'إِلَّا بَابُ أَبِي بَكْرٍ' } },
    ],
  },
  {
    key: 'uthman', name: 'عُثْمَانُ بنُ عَفَّانَ', about: 'ذو النورين، وبئر رومة، والمصحف',
    nasab: ['عُثْمَانُ', 'عَفَّانَ', 'أَبِي العَاصِ', 'أُمَيَّةَ', 'عَبْدِ شَمْسٍ', COLUMN.manaf], siyar: [[3, 149], [4, 386], [5, 107], [5, 276], ...FOR_THE_PROPHETS_COLUMN],
    pages: [
      { text: 'nurayn', title: 'ذو النورين', ref: siyarLine([[3, 149], [3, 150]]), note: { words: 'زوج ابنتي رسول الله ﷺ', with: 'house' }, cues: { lights: 'وذو النورين', house: 'وزوج الابنتين' } },
      { text: 'rumah', title: 'مَنْ حَفَرَ رُومَةَ فَلَهُ الْجَنَّةُ', ref: 'صحيح البخاري ٢٧٧٨',
        cues: { dig: 'مَنْ حَفَرَ رُومَةَ', water: 'فَحَفَرْتُهَا', army: ['أَلَسْتُمْ تَعْلَمُونَ', 2], who: 'مَنْ جَهَّزَ', gave: 'فَجَهَّزْتُهُمْ', shine: 'فَصَدَّقُوهُ' } },
      { text: 'gate', title: 'ائْذَنْ لَهُ وَبَشِّرْهُ بِالْجَنَّةِ', ref: 'صحيح البخاري ٣٦٩٥',
        cues: { open1: ['فَقَالَ: ائْذَنْ لَهُ', 1], shut1: ['ثُمَّ جَاءَ آخَرُ', 1], open2: ['فَقَالَ: ائْذَنْ لَهُ', 2], shut2: ['ثُمَّ جَاءَ آخَرُ', 2], open3: ['ائْذَنْ لَهُ', 3], name1: 'فَإِذَا أَبُو بَكْرٍ', name2: 'فَإِذَا عُمَرُ', trial: 'عَلَى بَلْوَى', name3: 'فَإِذَا عُثْمَانُ' } },
      { text: 'afaq', title: 'إِلَى كُلِّ أُفُقٍ بِمُصْحَفٍ', ref: 'صحيح البخاري ٤٩٨٧', cues: { sheets: 'أَنْ أَرْسِلِي إِلَيْنَا', bound: 'فَنَسَخُوهَا', send: 'وَأَرْسَلَ إِلَى كُلِّ أُفُقٍ' } },
    ],
  },
  {
    key: 'ali', name: 'عَلِيُّ بنُ أَبِي طَالِبٍ', about: 'أبو تراب، وراية خيبر، وتبوك',
    nasab: ['عَلِيُّ', 'أَبِي طَالِبٍ', COLUMN.muttalib], siyar: [[4, 144], [6, 245], ...FOR_THE_PROPHETS_COLUMN],
    pages: [
      { text: 'masjid', title: 'قُمْ أَبَا تُرَابٍ', ref: 'صحيح البخاري ٤٤١', cues: { dust: 'وَأَصَابَهُ تُرَابٌ', wipe: 'فَجَعَلَ رَسُولُ اللهِ' } },
      { text: 'rayah', title: 'يُحِبُّ اللهَ وَرَسُولَهُ\nوَيُحِبُّهُ اللهُ وَرَسُولُهُ', ref: 'صحيح البخاري ٤٢١٠', cues: { night: 'قَالَ: فَبَاتَ النَّاسُ', dawn: 'فَلَمَّا أَصْبَحَ النَّاسُ', raise: 'فَأَعْطَاهُ الرَّايَةَ' } },
      { text: 'tabuk', title: 'بِمَنْزِلَةِ هَارُونَ مِنْ مُوسَى', ref: 'صحيح البخاري ٤٤١٦', cues: { night: 'خَرَجَ إِلَى تَبُوكَ', lamps: 'وَاسْتَخْلَفَ عَلِيًّا', place: 'بِمَنْزِلَةِ هَارُونَ' } },
      { text: 'habbah', title: 'لَا يُحِبَّنِي إِلَّا مُؤْمِنٌ', ref: 'صحيح مسلم ٧٨', cues: { split: 'وَالَّذِي فَلَقَ الْحَبَّةَ', promise: 'إِنَّهُ لَعَهْدُ', loves: 'أَنْ لَا يُحِبَّنِي' } },
    ],
  },
];

export const caliphOf = (key: string | undefined) => CALIPHS.find(caliph => caliph.key === key);

export const calledBy = ({ kunya, nasab }: Pick<Caliph, 'kunya' | 'nasab'>) => kunya ?? nasab[0];

export const prophetColumn = ({ nasab }: Pick<Caliph, 'nasab'>): readonly string[] =>
  PROPHET_NASAB.slice(0, (PROPHET_NASAB as readonly string[]).indexOf(nasab[nasab.length - 1]));

export const MEETS_LINE = 'يلتقي نسبه بنسب رسول الله ﷺ في';

export const nasabRef = (caliph: Caliph) => siyarLine(caliph.siyar);
