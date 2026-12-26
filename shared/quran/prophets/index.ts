export type Prophet = { slug: string; name: string; nameEn: string; of?: string; title?: string; honor?: string; shown?: string; toldWith?: string };

export const PROPHETS: Prophet[] = [
  { slug: 'adam', name: 'آدم', nameEn: 'Adam' },
  { slug: 'idris', name: 'إدريس', nameEn: 'Idris' },
  { slug: 'nuh', name: 'نوح', nameEn: 'Nuh' },
  { slug: 'hud', name: 'هود', nameEn: 'Hud' },
  { slug: 'salih', name: 'صالح', nameEn: 'Salih' },
  { slug: 'ibrahim', name: 'إبراهيم', nameEn: 'Ibrahim' },
  { slug: 'lut', name: 'لوط', nameEn: 'Lut' },
  { slug: 'shuayb', name: 'شعيب', nameEn: 'Shuayb' },
  { slug: 'ismail', name: 'إسماعيل', nameEn: 'Ismail' },
  { slug: 'ishaq', name: 'إسحاق', nameEn: 'Ishaq' },
  { slug: 'yaqub', name: 'يعقوب', nameEn: 'Yaqub', toldWith: 'ishaq' },
  { slug: 'yusuf', name: 'يوسف', nameEn: 'Yusuf' },
  { slug: 'ayyub', name: 'أيوب', nameEn: 'Ayyub' },
  { slug: 'dhul-kifl', name: 'ذو الكفل', nameEn: 'Dhul-Kifl', of: 'ذي الكفل' },
  { slug: 'yunus', name: 'يونس', nameEn: 'Yunus' },
  { slug: 'musa', name: 'موسى', nameEn: 'Musa' },
  { slug: 'harun', name: 'هارون', nameEn: 'Harun', toldWith: 'musa' },
  { slug: 'ilyas', name: 'إلياس', nameEn: 'Ilyas' },
  { slug: 'alyasa', name: 'اليسع', nameEn: 'Alyasa' },
  { slug: 'dawud', name: 'داود', nameEn: 'Dawud' },
  { slug: 'sulayman', name: 'سليمان', nameEn: 'Sulayman' },
  { slug: 'zakariyya', name: 'زكريا', nameEn: 'Zakariyya' },
  { slug: 'yahya', name: 'يحيى', nameEn: 'Yahya', toldWith: 'zakariyya' },
  { slug: 'isa', name: 'عيسى', nameEn: 'Isa' },
  { slug: 'muhammad', name: 'محمد', honor: 'ﷺ', shown: 'رسول الله ﷺ', nameEn: 'Muhammad', title: 'سيرة النبي ﷺ في القرآن' },
];

export const prophetName = (prophet: Prophet) => prophet.shown ?? `${prophet.name} ${prophet.honor ?? 'عليه السلام'}`;

export const pageName = (prophet: Prophet) => {
  const names = [prophet, ...PROPHETS.filter(({ toldWith }) => toldWith === prophet.slug)].map(({ name }) => name);
  return names.length > 1 ? `${names.join(' و')} عليهما السلام` : prophetName(prophet);
};

export const storyName = (prophet: Prophet) => `قصة ${pageName({ ...prophet, name: prophet.of ?? prophet.name }).replace(' السلام', '\u00a0السلام')}`;

export const findProphet = (slug: string) => PROPHETS.find(p => p.slug === slug);

export const storyTitle = (prophet: Prophet) => prophet.title ?? `قصة ${prophet.of ?? prophet.name} عليه السلام في القرآن`;
