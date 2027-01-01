import { plainName } from '@shared/quran/normalize';

const plain = plainName;

/**
 * Our name for each run of al-Bukhari's headings, and the words in a heading that put it there. The first that matches
 * wins, so a narrower heading («زمن الفتح», «في مرضه الذي») comes before a wider one («بمكة», «مرض»).
 */
export const CHAPTERS: { name: string; in: string[] }[] = [
  { name: 'مبعثه ﷺ', in: ['مبعث'] },
  { name: 'مقدمه ﷺ المدينة', in: ['أمض', 'مقدم', 'إقامة المهاجر', 'التاريخ', 'إتيان اليهود'] },
  { name: 'فتح مكة', in: ['زمن الفتح', 'الفتح', 'أعلى مكة'] },
  { name: 'أذى المشركين بمكة', in: ['بمكة', 'تقاسم'] },
  { name: 'من أسلم بمكة', in: ['إسلام أبي بكر', 'سعد بن أبي وقاص', 'أبي ذر', 'سعيد بن زيد', 'عمر بن الخطاب'] },
  { name: 'الجن', in: ['الجن'] },
  { name: 'انشقاق القمر', in: ['القمر'] },
  { name: 'الهجرة إلى الحبشة', in: ['الحبشة', 'النجاشي'] },
  { name: 'وفاة أبي طالب', in: ['قصة أبي طالب'] },
  { name: 'الإسراء والمعراج', in: ['المعراج', 'الإسراء'] },
  { name: 'بيعة العقبة', in: ['العقبة'] },
  { name: 'زواجه ﷺ بعائشة', in: ['عائشة'] },
  { name: 'الهجرة إلى المدينة', in: ['إلى المدينة'] },
  { name: 'المؤاخاة', in: ['آخى'] },
  { name: 'إسلام سلمان', in: ['سلمان'] },
  { name: 'غزوة العشيرة', in: ['العشيرة'] },
  { name: 'غزوة بدر', in: ['بدر', 'تستغيثون', 'أبي جهل', 'كفار قريش'] },
  { name: 'بنو النضير', in: ['النضير'] },
  { name: 'قتل كعب بن الأشرف', in: ['الأشرف'] },
  { name: 'قتل أبي رافع', in: ['أبي رافع'] },
  { name: 'غزوة أحد', in: ['أحد', 'طائفتان', 'تولوا', 'ليس لك', 'سليط', 'حمزة', 'استجابوا', 'نعاسا'] },
  { name: 'الرجيع وبئر معونة', in: ['معونة'] },
  { name: 'غزوة الخندق', in: ['الخندق'] },
  { name: 'بنو قريظة', in: ['مرجع'] },
  { name: 'ذات الرقاع', in: ['الرقاع'] },
  { name: 'غزوة بني المصطلق', in: ['المصطلق'] },
  { name: 'غزوة أنمار', in: ['أنمار'] },
  { name: 'حديث الإفك', in: ['الإفك'] },
  { name: 'الحديبية', in: ['الحديبية'] },
  { name: 'عكل وعرينة', in: ['عرينة'] },
  { name: 'غزوة ذي قرد', in: ['ذي قرد'] },
  { name: 'غزوة خيبر', in: ['خيبر'] },
  { name: 'عمرة القضاء', in: ['القضاء'] },
  { name: 'غزوة مؤتة', in: ['مؤتة'] },
  { name: 'غزوة حنين', in: ['حنين', 'أوطاس'] },
  { name: 'غزوة الطائف', in: ['الطائف'] },
  { name: 'البعوث', in: ['الحرقات', 'جذيمة', 'حذافة', 'إلى اليمن', 'الخلصة', 'السلاسل', 'سيف البحر', 'زيد بن حارثة', 'قبل نجد'] },
  { name: 'حج أبي بكر سنة تسع', in: ['حج أبي بكر'] },
  { name: 'الوفود', in: ['عيينة', 'وفد', 'نجران', 'عمان', 'الأشعريين', 'دوس', 'العنسي'] },
  { name: 'حجة الوداع', in: ['الوداع'] },
  { name: 'غزوة تبوك', in: ['تبوك', 'الثلاثة', 'الحجر'] },
  { name: 'كتبه ﷺ إلى الملوك', in: ['كسرى'] },
  { name: 'مرضه ﷺ ووفاته', in: ['في مرضه الذي', 'مرض', 'آخر ما تكلم', 'وفاة النبي'] },
  { name: 'عدد غزواته ﷺ', in: ['كم غزا'] },
];

/** The chapter for a story no event here places. */
export const OTHER_CHAPTER = 'قصص أخرى';

/**
 * Where a story goes when its own words name the event: one whose reports are all outside al-Bukhari's sira books, or one
 * al-Bukhari tells under another event (az-Zubayr at al-Yarmuk stands in his chapters on Badr for the wound of Badr in it).
 */
export const CHAPTER_OF_STORY: Record<string, string> = {
  'the-opening-of-his-chest': 'مبعثه ﷺ',
  'first-revelation-of-the-quran': 'مبعثه ﷺ',
  'the-revelation-of-al-muddaththir': 'مبعثه ﷺ',
  'the-call-from-al-safa': 'مبعثه ﷺ',
  'al-walid-hears-the-quran': 'أذى المشركين بمكة',
  'utbah-offers-and-hears-fussilat': 'أذى المشركين بمكة',
  'journey-to-taif': 'أذى المشركين بمكة',
  'the-jinn-hear-the-quran': 'الجن',
  'islam-of-dimad': 'من أسلم بمكة',
  'change-of-the-qiblah': 'مقدمه ﷺ المدينة',
  'the-consultation-before-badr': 'غزوة بدر',
  'hudhayfah-and-his-father-before-badr': 'غزوة بدر',
  'the-seven-of-the-ansar-at-uhud': 'غزوة أحد',
  'hudhayfah-on-the-night-of-the-confederates': 'غزوة الخندق',
  'the-ansar-on-the-day-of-the-conquest': 'فتح مكة',
  'umm-sulayms-dagger': 'غزوة حنين',
  'salamah-and-the-spy': 'غزوة حنين',
  'abu-sufyan-before-heraclius': 'كتبه ﷺ إلى الملوك',
  'az-zubayr-at-al-yarmuk': OTHER_CHAPTER,
};

/** Our chapter for one of al-Bukhari's headings. */
export function chapterOfBab(title: string): string {
  const words = plain(title);
  const chapter = CHAPTERS.find(each => each.in.some(word => words.includes(word)));
  if (!chapter) throw new Error(`No chapter for al-Bukhari's heading «${title}»`);
  return chapter.name;
}
