import { sahih } from '@/lib/catalog/sahihText';
import type { CatalogEvent } from '@/lib/catalog/types';

// Name, type and year stay the seed's. The chapter places the revelation in
// Ramadan at Hira and dates it by his age, forty, rather than by a year.
const firstRevelationOfTheQuran = {
  kind: 'EVENT',
  slug: 'first-revelation-of-the-quran',
  name: 'نزول الوحي الأول',
  nameTransliterated: 'The First Revelation of the Quran',
  type: 'OTHER',
  fields: {
    description: {
      value:
        'كان يجاور بحراء من كل سنة شهرا، فلما كان الشهر الذي أراد الله كرامته فيه، وهو رمضان، جاءه الملك فقال: اقرأ. فقال: ما أنا بقارئ. حتى أنزل عليه: اقرأ باسم ربك الذي خلق.',
      claims: ['prophet/first-revelation', 'prophet/first-revelation-ramadan'],
    },
  },
  people: [{ person: 'prophet-muhammad', claims: ['prophet/first-revelation'] }, { person: 'khadijah-bint-khuwaylid' }, { person: 'waraqah-ibn-nawfal' }],
  tags: ['REVEALED_ABOUT'],
  ayat: [
    {
      kind: 'REVEALED_ABOUT',
      from: '96:1',
      to: '96:5',
      evidence: [{ source: 'sahih-al-bukhari', hadith: 4953, url: 'https://sunnah.com/bukhari:4953', quote: sahih('bukhari', 4953, 1316, 1525) }],
    },
  ],
  reports: [
    {
      isnad: sahih('bukhari', 3, 0, 183),
      source: { slug: 'sahih-al-bukhari', hadith: 3, url: 'https://sunnah.com/bukhari:3' },
      moments: [
        { title: "الرؤيا الصالحة", text: sahih('bukhari', 3, 184, 344), people: ['prophet-muhammad'] },
        { title: "في غار حراء", text: sahih('bukhari', 3, 345, 602), people: ['prophet-muhammad', 'khadijah-bint-khuwaylid'] },
        { title: "﴿اقرأ باسم ربك﴾", text: sahih('bukhari', 3, 603, 1145), people: ['prophet-muhammad'] },
        { title: "«زملوني زملوني»", text: sahih('bukhari', 3, 1146, 1405), people: ['prophet-muhammad', 'khadijah-bint-khuwaylid'] },
        { title: "«كلا والله ما يخزيك الله أبدا»", text: sahih('bukhari', 3, 1406, 1601), people: ['khadijah-bint-khuwaylid', 'prophet-muhammad'] },
        { title: "عند ورقة بن نوفل", text: sahih('bukhari', 3, 1602, 2111), people: ['khadijah-bint-khuwaylid', 'prophet-muhammad', 'waraqah-ibn-nawfal'] },
        { title: "«هذا الناموس الذي نزل الله على موسى»", text: sahih('bukhari', 3, 2112, 2523), people: ['waraqah-ibn-nawfal', 'prophet-muhammad'] },
      ],
    },
    {
      isnad: sahih('bukhari', 4953, 0, 395),
      source: { slug: 'sahih-al-bukhari', hadith: 4953, url: 'https://sunnah.com/bukhari:4953' },
      moments: [
        { title: "الرؤيا الصادقة", text: sahih('bukhari', 4953, 396, 547), people: ['prophet-muhammad'] },
        { title: "في غار حراء", text: sahih('bukhari', 4953, 548, 824), people: ['prophet-muhammad', 'khadijah-bint-khuwaylid'] },
        { title: "﴿اقرأ باسم ربك﴾", text: sahih('bukhari', 4953, 825, 1525), people: ['prophet-muhammad'] },
        { title: "«زملوني زملوني»", text: sahih('bukhari', 4953, 1526, 1787), people: ['prophet-muhammad', 'khadijah-bint-khuwaylid'] },
        { title: "«كلا أبشر»", text: sahih('bukhari', 4953, 1788, 2027), people: ['khadijah-bint-khuwaylid', 'prophet-muhammad'] },
        { title: "عند ورقة بن نوفل", text: sahih('bukhari', 4953, 2028, 2499), people: ['khadijah-bint-khuwaylid', 'prophet-muhammad', 'waraqah-ibn-nawfal'] },
        { title: "«هذا الناموس الذي أنزل على موسى»", text: sahih('bukhari', 4953, 2500, 2928), people: ['waraqah-ibn-nawfal', 'prophet-muhammad'] },
      ],
    },
  ],
} satisfies CatalogEvent;

export default firstRevelationOfTheQuran;
