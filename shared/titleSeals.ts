import { kunyaName, type AppPerson } from './tarajim';
import { bareName } from './tarajimLine';
import { agreed, cardNames, inName, laqabKey, type CardName } from './tarajimNames';
import { TARAJIM_GROUPS, unvowelled } from './tarajimGroups';

export const SEAL_OF_THE_PROPHET = { key: 'title:messenger', written: ['رَسُوْلُ اللهِ', 'ﷺ'], said: 'رَسُوْلُ اللهِ ﷺ' } as const;

type Seal = { key: string; written: readonly string[]; said: string };
const seal = (key: string, ...written: string[]): Seal => ({ key, written, said: written.join(' ') });
const laqab = (name: string, ...written: string[]) => seal(laqabKey(name), ...written);
const title = (key: string, ...written: string[]) => seal(`title:${key}`, ...written);

export const TITLE_SEALS: readonly Seal[] = [
  title('siddiq-al-ummah', 'صِدِّيْقُ', 'الأُمَّةِ'),
  title('al-farouq', 'الفَارُوْقُ'),
  title('dhu-al-nurayn', 'ذو', 'النورين'),
  title('amin-al-ummah', 'أَمِيْنُ', 'الأُمَّةِ'),
  title('hawari-al-ummah', 'حَوَارِيُّ', 'الأُمَّةِ'),
  title('sayyidat-nisa-ahl-al-jannah', 'سَيِّدَةُ نِسَاءِ', 'أَهْلِ الجَنَّةِ'),
  title('siddiqa', 'الصِّدِّيْقَةُ'),
  laqab('الطاهرة', 'الطَّاهِرَةُ'),
  laqab('عتيق', 'عَتِيْقٌ'),
  laqab('أسد الله', 'أَسَدُ اللهِ'),
  laqab('سيف الله تعالى', 'سَيْفُ اللهِ'),
  laqab('ذو الجناحين', 'ذُوْ', 'الجَنَاحَيْنِ'),
  laqab('أبو المساكين', 'أَبُو', 'المَسَاكِيْنِ'),
  laqab('ذات النطاقين', 'ذَاتُ', 'النِّطَاقَيْنِ'),
  laqab('ذو الشهادتين', 'ذُوْ', 'الشَّهَادَتَيْنِ'),
  laqab('ذو النور', 'ذُوْ النُّوْرِ'),
  laqab('كاتب الوحي', 'كَاتِبُ', 'الوَحْيِ'),
  laqab('الكاتب', 'الكَاتِبُ'),
  laqab('سيد القراء', 'سَيِّدُ', 'القُرَّاءِ'),
  laqab('فقيه الأمة', 'فَقِيْهُ', 'الأُمَّةِ'),
  laqab('خطيب الأنصار', 'خَطِيْبُ', 'الأَنْصَارِ'),
  laqab('صاحب السر', 'صَاحِبُ', 'السِّرِّ'),
  laqab('حب رسول الله صلى الله عليه وسلم', 'حِبُّ', 'رَسُوْلِ اللهِ', 'ﷺ'),
  laqab('شاعر رسول الله صلى الله عليه وسلم', 'شَاعِرُ', 'رَسُوْلِ اللهِ', 'ﷺ'),
  laqab('فارس رسول الله', 'فَارِسُ', 'رَسُوْلِ اللهِ', 'ﷺ'),
  laqab('عائذ بيت الله', 'عَائِذُ', 'بَيْتِ اللهِ'),
  laqab('أم المساكين', 'أُمُّ', 'المَسَاكِيْنِ'),
  laqab('حجر الخير', 'حُجْرُ', 'الخَيْرِ'),
  laqab('نسيج وحده', 'نَسِيْجُ', 'وَحْدِهِ'),
  laqab('الكامل', 'الكَامِلُ'),
  laqab('المرقال', 'المِرْقَالُ'),
  title('first-wife', 'أَوَّلُ زَوْجَاتِ', 'النَّبِيِّ ﷺ'),
  { ...title('the-ten-promised-paradise', 'مِنَ', 'العَشَرَةِ'), said: 'من العشرة المبشرين بالجنة' },
  title('mother-of-believers', 'أُمُّ', 'المُؤْمِنِيْنَ'),
  title('daughter-of-prophet', 'بِنْتُ', 'النَّبِيِّ ﷺ'),
  title('naqib', 'مِنَ', 'النُّقَبَاءِ'),
  title('al-sabiqoon', 'مِنَ', 'السَّابِقِيْنَ'),
  title('the-six-of-the-shura', 'مِنْ أَهْلِ', 'الشُّوْرَى'),
];

const PROPHET = 'prophet-muhammad';
const IN_THE_SEAL = new Set(['title:messenger', 'title:prophet']);

const NOT_A_TRIBE = new Set(['المدني', 'المكي', 'الكوفي', 'البصري', 'الشامي', 'المصري', 'الحجازي', 'القبائي', 'البدري', 'النبوي', 'الصحابي', 'الإسرائيلي', 'الإبراهيمي']);
const WIDE_TRIBES = new Set(['القرشي', 'القرشية', 'الأنصاري', 'الأنصارية']);
const MISPRINTED_TRIBE = new Set(['rabiah-ibn-abdullah-ibn-al-hudayr']);
const NAME_IN_DISPUTE = new Set(['al-kilabiyyah']);
const words = (text: string) => text.replace(/[،.؛:*()-]/gu, ' ').split(/\s+/u).filter(Boolean);

function kunyaOf(person: AppPerson) {
  const fact = person.kunya.find(agreed);
  if (!fact) return undefined;
  const [first, ...rest] = words(fact.text);
  const lead = /^أب/u.test(unvowelled(first)) ? 'أَبُو' : 'أُمُّ';
  return inName(person, kunyaName(fact.text)) ? undefined : seal('kunya', lead, rest.join(' '));
}

function tribeOf(person: AppPerson) {
  const tribes = words(person.fullName?.text ?? '').filter(word => /^ال.*(?:يُّ|يُّ|يَّةُ|يَّةُ)$/u.test(word))
    .filter(word => !NOT_A_TRIBE.has(unvowelled(word)) && !inName(person, word));
  const tribe = tribes.find(word => !MISPRINTED_TRIBE.has(person.slug) && !WIDE_TRIBES.has(unvowelled(word))) ?? tribes[0];
  return tribe ? seal('tribe', tribe) : undefined;
}

function firstNameOf(person: AppPerson) {
  const given = words((!NAME_IN_DISPUTE.has(person.slug) && person.nasab[0]) || person.name);
  const own = given.filter(word => !inName(person, word));
  const name = own.length > 0 ? own : given;
  const printed = words(person.vowelled ?? '');
  return seal('name', ...(printed[0] && bareName(printed[0]) === bareName(name[0]) ? printed.slice(0, name.length) : name));
}

export function personSeal(person: AppPerson, group?: string): { seal: Seal; line: string } {
  const names = cardNames(person);
  if (person.slug === PROPHET) return { seal: SEAL_OF_THE_PROPHET, line: names.filter(({ key }) => !IN_THE_SEAL.has(key)).map(({ name }) => unvowelled(name)).join('، ') };
  const held = new Set(names.filter(name => name.facts.some(agreed) && !inName(person, name.name)).map(({ key }) => key));
  const written = [...TITLE_SEALS.filter(({ key }) => held.has(key) && key !== `title:${group}`), kunyaOf(person), tribeOf(person)].filter(each => !!each);
  return { seal: written[0] ?? firstNameOf(person), line: written[1]?.said ?? '' };
}

const NOT_TITLES = new Set(['kunya', 'tribe', 'name']);
export const holdsTitle = ({ key }: Pick<Seal, 'key'>) => !NOT_TITLES.has(key);

const WITH_THE_WORD_BEFORE = new Set(['الله', 'أهل', 'ولد']);
const WITH_THE_WORD_AFTER = new Set(['أبي', 'أحد', 'ليلة']);

export function nameInRing({ name }: Pick<CardName, 'name'>): string[] {
  const lines: string[] = [];
  let word = '';
  for (const each of words(unvowelled(name).replace('صلى الله عليه وسلم', 'ﷺ'))) {
    if (lines.length > 0 && (WITH_THE_WORD_BEFORE.has(each) || WITH_THE_WORD_AFTER.has(word))) lines[lines.length - 1] += ` ${each}`;
    else lines.push(each);
    word = each;
  }
  return lines;
}

export const sealLines = (people: readonly AppPerson[]) => [...new Set([
  ...[...TITLE_SEALS, ...people.flatMap(person => [personSeal(person).seal, ...TARAJIM_GROUPS.map(({ key }) => personSeal(person, key).seal)])].flatMap(({ written }) => written),
  ...people.flatMap(person => cardNames(person).flatMap(nameInRing)),
])];
