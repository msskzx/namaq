import type { DriftDoor } from '@/ui/DriftingDoors';

const DOES: readonly DriftDoor[] = [
  { label: 'الحديث', art: 'hadith' }, { label: 'التراجم', art: 'people' }, { label: 'الأذكار', art: 'adhkar' }, { label: 'الاختبارات', art: 'quiz' }, { label: 'الغزوات', art: 'battles' }, { label: 'القراءات', art: 'qiraat' },
  { label: 'المتشابهات', art: 'trees' }, { label: 'النسب', art: 'nasab' }, { label: 'العلاقات', art: 'ties' }, { label: 'غريب القرآن', art: 'words' }, { label: 'ترتيب السور', art: 'order' }, { label: 'البلاغة', art: 'balagha' },
];

const TALL = 1280 / 720;
const WIDE = 672 / 1200;
const SHOWS: readonly DriftDoor[] = [
  { label: 'المشاهد', art: 'scenes' },
  { label: 'أصحاب الأخدود', picture: require('../../../assets/scenes/ukhdud.jpg'), shape: TALL, focus: 0.7 },
  { label: 'سورة الشمس', picture: require('../../../assets/scenes/shams.jpg'), shape: TALL, focus: 0.6 },
  { label: 'عبد الله بن عتيك', picture: require('../../../assets/scenes/castle.jpg'), shape: TALL, focus: 0.55 },
  { label: 'بئر الحديبية', picture: require('../../../assets/scenes/hudaybiyah.jpg'), shape: TALL, focus: 0.76 },
  { label: 'ريح تبوك', picture: require('../../../assets/scenes/tabuk.jpg'), shape: TALL, focus: 0.62 },
  { label: 'قصص الأنبياء', art: 'prophets' },
  { label: 'السيرة', art: 'stories' },
  { label: 'الإسراء والمعراج', picture: require('../../../assets/chapters/isra-and-miraj.webp'), shape: WIDE, focus: 0.5 },
  { label: 'الهجرة إلى الحبشة', picture: require('../../../assets/chapters/hijra-to-abyssinia.webp'), shape: WIDE, focus: 0.5 },
  { label: 'غزوة خيبر', picture: require('../../../assets/chapters/khaybar.webp'), shape: WIDE, focus: 0.6 },
  { label: 'بيعة العقبة', picture: require('../../../assets/chapters/aqabah.webp'), shape: WIDE, focus: 0.6 },
];

const HALF = 6;
export const INSIDE = { above: [DOES.slice(0, HALF), DOES.slice(HALF)], below: [SHOWS.slice(0, HALF), SHOWS.slice(HALF)] } as const;
export const INSIDE_NAMES = [...DOES, ...SHOWS].map(({ label }) => label);
