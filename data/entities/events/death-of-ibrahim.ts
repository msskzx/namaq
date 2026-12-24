import { sahih } from '@/lib/catalog/sahihText';
import type { CatalogEvent } from '@/lib/catalog/types';

const deathOfIbrahim = {
  kind: 'EVENT',
  slug: 'death-of-ibrahim',
  name: "وفاة ابنه إبراهيم",
  nameTransliterated: "The death of his son Ibrahim",
  type: 'OTHER',
  fields: {},
  people: [{ person: 'prophet-muhammad' }, { person: 'ibrahim-ibn-muhammad' }, { person: 'abdur-rahman-ibn-awf' }],
  tags: ['HIS_WORDS'],
  reports: [
    {
      isnad: sahih('bukhari', 1303, 0, 180),
      source: { slug: 'sahih-al-bukhari', hadith: 1303, url: 'https://sunnah.com/bukhari:1303' },
      moments: [
        { title: "قبّله وشمّه", text: sahih('bukhari', 1303, 181, 347), people: ['prophet-muhammad', 'ibrahim-ibn-muhammad'] },
        { title: "«إنها رحمة»", text: sahih('bukhari', 1303, 348, 602), people: ['prophet-muhammad', 'ibrahim-ibn-muhammad', 'abdur-rahman-ibn-awf'] },
        { title: "«إن العين تدمع»", text: sahih('bukhari', 1303, 603, 898), people: ['prophet-muhammad', 'ibrahim-ibn-muhammad'] },
      ],
    },
    {
      isnad: sahih('muslim', 2315, 0, 210),
      source: { slug: 'sahih-muslim', hadith: 2315, url: 'https://sunnah.com/muslim:2315' },
      moments: [
        { title: "«ولد لي الليلة غلام»", text: sahih('muslim', 2315, 211, 374), people: ['prophet-muhammad', 'ibrahim-ibn-muhammad'] },
        { title: "ضمه إليه", text: sahih('muslim', 2315, 375, 734), people: ['prophet-muhammad', 'ibrahim-ibn-muhammad'] },
        { title: "«تدمع العين ويحزن القلب»", text: sahih('muslim', 2315, 735, 1004), people: ['prophet-muhammad', 'ibrahim-ibn-muhammad'] },
      ],
    },
    {
      isnad: sahih('bukhari', 1043, 0, 195),
      source: { slug: 'sahih-al-bukhari', hadith: 1043, url: 'https://sunnah.com/bukhari:1043' },
      moments: [
        { title: "كسفت الشمس يوم مات", text: sahih('bukhari', 1043, 196, 331), people: ['prophet-muhammad', 'ibrahim-ibn-muhammad'] },
        { title: "«لا ينكسفان لموت أحد»", text: sahih('bukhari', 1043, 332, 484), people: ['prophet-muhammad'] },
      ],
    },
  ],
} satisfies CatalogEvent;

export default deathOfIbrahim;
