import type { AppPerson } from './tarajim';
import { kunyaName } from './tarajim';
import { cardNames, inName, laqabKey, settled } from './tarajimNames';
import { unvowelled } from './tarajimGroups';

export const SEAL_OF_THE_PROPHET = { key: 'title:messenger', written: ['رسول الله', 'ﷺ'], said: 'رسول الله ﷺ' } as const;

type Seal = { key: string; written: readonly string[]; said: string };
const seal = (key: string, ...written: string[]): Seal => ({ key, written, said: written.join(' ') });
const laqab = (name: string, ...written: string[]) => seal(laqabKey(name), ...written);
const title = (key: string, ...written: string[]) => seal(`title:${key}`, ...written);

export const TITLE_SEALS: readonly Seal[] = [
  title('siddiq-al-ummah', 'صديق', 'الأمة'),
  title('al-farouq', 'الفاروق'),
  title('dhu-al-nurayn', 'ذو', 'النورين'),
  title('amin-al-ummah', 'أمين', 'الأمة'),
  title('hawari-al-ummah', 'حواري', 'الأمة'),
  title('sayyidat-nisa-ahl-al-jannah', 'سيدة نساء', 'أهل الجنة'),
  title('siddiqa', 'صديقة'),
  title('killer-of-abu-jahl', 'قاتل', 'أبي جهل'),
  laqab('الطاهرة', 'الطاهرة'),
  laqab('عتيق', 'عتيق'),
  laqab('أسد الله', 'أسد الله'),
  laqab('سيف الله تعالى', 'سيف الله'),
  laqab('ذو الجناحين', 'ذو', 'الجناحين'),
  laqab('أبو المساكين', 'أبو', 'المساكين'),
  laqab('ذات النطاقين', 'ذات', 'النطاقين'),
  laqab('ذو الشهادتين', 'ذو', 'الشهادتين'),
  laqab('ذو النور', 'ذو النور'),
  laqab('كاتب الوحي', 'كاتب', 'الوحي'),
  laqab('الكاتب', 'الكاتب'),
  laqab('سيد القراء', 'سيد', 'القراء'),
  laqab('فقيه الأمة', 'فقيه', 'الأمة'),
  laqab('خطيب الأنصار', 'خطيب', 'الأنصار'),
  laqab('صاحب السر', 'صاحب', 'السر'),
  laqab('حب رسول الله صلى الله عليه وسلم', 'حب', 'رسول الله ﷺ'),
  laqab('شاعر رسول الله صلى الله عليه وسلم', 'شاعر', 'رسول الله ﷺ'),
  laqab('فارس رسول الله', 'فارس', 'رسول الله ﷺ'),
  laqab('عائذ بيت الله', 'عائذ', 'بيت الله'),
  laqab('أم المساكين', 'أم', 'المساكين'),
  laqab('حجر الخير', 'حجر', 'الخير'),
  laqab('نسيج وحده', 'نسيج', 'وحده'),
  laqab('الكامل', 'الكامل'),
  laqab('المرقال', 'المرقال'),
  title('first-wife', 'أول زوجات', 'النبي ﷺ'),
  { ...title('the-ten-promised-paradise', 'من', 'العشرة'), said: 'من العشرة المبشرين بالجنة' },
  title('mother-of-believers', 'أم', 'المؤمنين'),
  title('daughter-of-prophet', 'بنت', 'النبي ﷺ'),
  title('naqib', 'من', 'النقباء'),
  title('al-sabiqoon', 'من', 'السابقين'),
  title('the-six-of-the-shura', 'من أهل', 'الشورى'),
];

export const SEAL_LINES = [...new Set([SEAL_OF_THE_PROPHET, ...TITLE_SEALS].flatMap(({ written }) => written))];

const PROPHET = 'prophet-muhammad';
const IN_THE_SEAL = new Set(['title:messenger', 'title:prophet']);

export function personSeal(person: AppPerson, group?: string): { seal?: Seal; line: string } {
  const names = cardNames(person);
  if (person.slug === PROPHET) return { seal: SEAL_OF_THE_PROPHET, line: names.filter(({ key }) => !IN_THE_SEAL.has(key)).map(({ name }) => unvowelled(name)).join('، ') };
  const held = new Set(names.filter(name => name.facts.some(settled) && !inName(person, name.name)).map(({ key }) => key));
  const [first, second] = TITLE_SEALS.filter(({ key }) => held.has(key) && key !== `title:${group}`);
  const kunya = person.kunya[0] ? unvowelled(kunyaName(person.kunya[0].text)) : '';
  return { seal: first, line: second?.said ?? (kunya && !inName(person, kunya) ? kunya : '') };
}
