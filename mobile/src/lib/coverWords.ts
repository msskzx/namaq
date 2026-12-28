import { num } from '@shared/quran/arabicNumber';
import { DARK_SEA_KEY } from '@shared/quran/scenes/darkSea';
import { prophetName, PROPHETS, type Prophet } from '@shared/quran/prophets';
import { surahName } from '@shared/quran/surahNames';
import { drawnScene, ofBook, ofSurah, shownRange, topicOf, type AyatScene, type DrawnMeaning } from '@shared/scenes/drawn';
import type { SurahScene } from '@shared/scenes/drawn/surah';
import type { CoverWords, Honorific } from '@/ui/CoverName';
import { findPerson, sentenceName } from './tarajim';

type Meant = { phrase: string; word?: string };
const meant = (phrase: string, word?: string): Meant => ({ phrase, word });

const MEANINGS: Record<string, Meant> = {
  abasa: meant('وَأَبّٗا', 'الأبّ'),
  adiyat: meant('وَٱلۡعَٰدِيَٰتِ', 'العاديات'),
  duha: meant('وَٱلضُّحَىٰ', 'الضحى'),
  falak: meant('يَسۡبَحُونَ', 'يسبحون'),
  falaq: meant('وَيَنۡعِهِۦٓۚ', 'ينعه'),
  farsh: meant('فَرَشۡنَٰهَا', 'فرشناها'),
  fulk: meant('ٱلۡجُودِيِّۖ', 'الجودي'),
  hashr: meant('مُّتَصَدِّعٗا'),
  ibrahim: meant('كَلِمَةٗ طَيِّبَةٗ', 'كلمة طيبة'),
  ikhlas: meant('ٱلصَّمَدُ', 'الصمد'),
  inshiqaq: meant('ٱتَّسَقَ', 'اتسق'),
  maeen: meant('مَّعِينِۭ', 'معين'),
  mahd: meant('مَهۡدٗا', 'مهدًا'),
  naba: meant('أَلۡفَافًا', 'ألفافًا'),
  nas: meant('ٱلۡجِنَّةِ', 'الجِنّة'),
  naziat: meant('دَحَىٰهَآ', 'دحاها'),
  qaf: meant('زَوۡجِۭ بَهِيجٖ', 'زوجٍ بهيجٍ'),
  qalam: meant('لَيَصۡرِمُنَّهَا', 'ليصرمنها'),
  qamar: meant('مُّنۡهَمِرٖ', 'منهمر'),
  rabwah: meant('وَابِلٞ', 'وابل'),
  saba: meant('أُكُلٍ', 'أُكُل'),
  sahab: meant('رُكَامٗا', 'ركامًا'),
  shams: meant('تَلَىٰهَا', 'تلاها'),
  subh: meant('ٱلۡفَلَقِ', 'الفلق'),
  wadi: meant('زَبَدٗا رَّابِيٗاۖ', 'زبدًا رابيًا'),
  waqiah: meant('تَحۡرُثُونَ', 'تحرثون'),
  zill: meant('سَاكِنٗا', 'ساكنًا'),
};

const INSIDE: Record<string, { main?: string; small: string }> = {
  fatiha: { main: 'أعظم سورة في القرآن', small: 'معانيها، وتفسيرها، وفضلها' },
  ikhlas: { small: 'معانيها، وتفسيرها، وفضلها' },
  nas: { small: 'معانيها، وتفسيرها' },
  subh: { small: 'معانيها، وتفسيرها، وفضلها' },
};

const HIM = 'رضي الله عنه';
const HER = 'رضي الله عنها';
const BOTH = 'رضي الله عنهما';
const TOLD_BY: Record<string, [person: string, prayer: string]> = {
  castle: ['al-baraa-ibn-azib', HIM],
  hudhayfah: ['hudhayfah-ibn-al-yaman', BOTH],
  ukhdud: ['suhaib-ibn-sinan', HIM],
  qarad: ['salamah-ibn-al-akwa', HIM],
  tabuk: ['abu-humayd-al-saidi', HIM],
  citron: ['abu-musa-al-ashari', HIM],
  dimad: ['abdullah-ibn-abbas', BOTH],
  ghayth: ['abu-musa-al-ashari', HIM],
  haya: ['aisha-bint-abi-bakr', HER],
  hijr: ['abdullah-ibn-umar', BOTH],
  hudaybiyah: ['al-baraa-ibn-azib', HIM],
  jidh: ['jabir-ibn-abdullah', BOTH],
  jiwar: ['aisha-bint-abi-bakr', HER],
  night: ['abu-hurayrah', HIM],
  qiblah: ['al-baraa-ibn-azib', HIM],
  rain: ['anas-ibn-malik', HIM],
  river: ['abu-hurayrah', HIM],
  sabeel: ['abdullah-ibn-umar', BOTH],
  salman: ['salman-al-farisi', HIM],
  itq: ['salman-al-farisi', HIM],
  sargh: ['abdullah-ibn-abbas', BOTH],
  ship: ['an-numan-ibn-bashir', BOTH],
  suraqah: ['سراقة بن مالك', HIM],
  tasbih: ['ali-ibn-abi-talib', HIM],
  trench: ['jabir-ibn-abdullah', BOTH],
  zawra: ['anas-ibn-malik', HIM],
};

const HIS = { sign: '﵁', said: HIM };
const THEIRS = { sign: '﵄', said: BOTH };
const HERO: Record<string, { name: string; honorific: Honorific; story: string; tellsIt?: true }> = {
  castle: { name: 'عبد الله بن عتيك', honorific: HIS, story: 'في حصن أبي رافع' },
  hudhayfah: { name: 'حذيفة بن اليمان', honorific: THEIRS, story: 'ليلة الأحزاب', tellsIt: true },
  qarad: { name: 'سلمة بن الأكوع', honorific: HIS, story: 'يوم ذي قرد', tellsIt: true },
  dimad: { name: 'ضماد الأزدي', honorific: HIS, story: 'قصة إسلامه' },
  salman: { name: 'سلمان الفارسي', honorific: HIS, story: 'رحلته إلى المدينة', tellsIt: true },
  itq: { name: 'سلمان الفارسي', honorific: HIS, story: 'إسلامه وعتقه', tellsIt: true },
  suraqah: { name: 'سراقة بن مالك', honorific: HIS, story: 'كتاب الأمان', tellsIt: true },
  haya: { name: 'عثمان بن عفان', honorific: HIS, story: 'حياؤه' },
  sargh: { name: 'عمر بن الخطاب', honorific: HIS, story: 'حين وقع الوباء' },
  jiwar: { name: 'أبو بكر الصديق', honorific: HIS, story: 'في جوار ابن الدغنة' },
  night: { name: 'أبو هريرة', honorific: HIS, story: 'يا ليلةً من طولها', tellsIt: true },
};
const HIMSELF = 'يرويه بنفسه';

export const heroWords = (id: string) => (HERO[id] ? `${HERO[id].name} ${HERO[id].story}` : '');

const meaningsOf = (scene: AyatScene | SurahScene): DrawnMeaning[] =>
  (ofSurah(scene) ? scene.pages.flatMap(page => page.blocks.flatMap(block => (block.kind === 'meanings' ? block.meanings : []))) : scene.pages.flatMap(page => page.meanings));

function meaningOf(scene: AyatScene | SurahScene): string | undefined {
  const { phrase, word } = MEANINGS[scene.id] ?? {};
  const found = meaningsOf(scene).find(each => each.phrase === phrase);
  return found && (word ? `${word}: ${found.meaning}` : found.meaning);
}

function toldBy(id: string): string | undefined {
  if (!TOLD_BY[id]) return undefined;
  const [teller, prayer] = TOLD_BY[id];
  const person = findPerson(teller);
  return `${prayer === HER ? 'ترويه' : 'يرويه'} ${person ? sentenceName(person) : teller}`;
}

const SURAH = 'سورة';
const ayatShown = (range: string) => `${/^[٠-٩]+$/.test(range) ? 'الآية' : 'الآيات'} ${range}`;

export function sceneCover(id: string): CoverWords | undefined {
  if (id === DARK_SEA_KEY) {
    const [surah, ayah] = id.split(':').map(Number);
    return { over: SURAH, name: surahName(surah), small: ayatShown(num(ayah)) };
  }
  const scene = drawnScene(id);
  if (!scene) return undefined;
  if (ofBook(scene)) {
    const { tellsIt, ...hero } = HERO[id] ?? { name: scene.title };
    return { ...hero, ...(tellsIt ? { main: HIMSELF } : { main: toldBy(id), small: TOLD_BY[id]?.[1] }), poster: true };
  }
  return { over: SURAH, name: surahName(scene.surah), main: INSIDE[id]?.main ?? meaningOf(scene), small: INSIDE[id]?.small ?? ayatIn(scene) };
}

const ayatIn = (scene: AyatScene | SurahScene) => (ofSurah(scene) ? undefined : ayatShown(shownRange(topicOf(scene))));

export function storyCover(prophet: Prophet): CoverWords {
  const names = [prophet, ...PROPHETS.filter(({ toldWith }) => toldWith === prophet.slug)].map(({ of, name }) => of ?? name);
  return { over: 'قصة', name: names.join(' و'), main: names.length > 1 ? 'عليهما السلام' : prophetName(prophet).slice(prophet.name.length + 1) };
}
