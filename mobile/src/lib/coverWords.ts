import { num } from '@shared/quran/arabicNumber';
import { DARK_SEA_KEY } from '@shared/quran/scenes/darkSea';
import { prophetName, PROPHETS, type Prophet } from '@shared/quran/prophets';
import { surahName } from '@shared/quran/surahNames';
import { drawnScene, ofBook, ofSurah, shownRange, topicOf, type AyatScene, type DrawnMeaning } from '@shared/scenes/drawn';
import type { SurahScene } from '@shared/scenes/drawn/surah';
import type { CoverWords } from '@/ui/CoverName';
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
  if (ofBook(scene)) return { name: scene.title, main: toldBy(id), small: TOLD_BY[id]?.[1] };
  return { over: SURAH, name: surahName(scene.surah), main: INSIDE[id]?.main ?? meaningOf(scene), small: INSIDE[id]?.small ?? ayatIn(scene) };
}

const ayatIn = (scene: AyatScene | SurahScene) => (ofSurah(scene) ? undefined : ayatShown(shownRange(topicOf(scene))));

export function storyCover(prophet: Prophet): CoverWords {
  const names = [prophet, ...PROPHETS.filter(({ toldWith }) => toldWith === prophet.slug)].map(({ of, name }) => of ?? name);
  return { over: 'قصة', name: names.join(' و'), main: names.length > 1 ? 'عليهما السلام' : prophetName(prophet).slice(prophet.name.length + 1) };
}
