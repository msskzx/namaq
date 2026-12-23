import { sahih } from '@/lib/catalog/sahihText';
import type { CatalogEvent } from '@/lib/catalog/types';

const theTrunkThatWept = {
  kind: 'EVENT',
  slug: 'the-trunk-that-wept',
  name: "حنين الجذع",
  nameTransliterated: "The trunk that wept",
  type: 'OTHER',
  fields: {},
  people: [{ person: 'prophet-muhammad' }],
  reports: [
    {
      isnad: sahih('bukhari', 2095, 0, 139),
      source: { slug: 'sahih-al-bukhari', hadith: 2095, url: 'https://sunnah.com/bukhari:2095' },
      moments: [
        { title: "منبر من امرأة من الأنصار", text: sahih('bukhari', 2095, 140, 356), people: ['prophet-muhammad'] },
        { title: "صاحت النخلة", text: sahih('bukhari', 2095, 357, 532), people: ['prophet-muhammad'] },
        { title: "ضمها إليه", text: sahih('bukhari', 2095, 533, 728), people: ['prophet-muhammad'] },
      ],
    },
    {
      isnad: sahih('bukhari', 3585, 0, 239),
      source: { slug: 'sahih-al-bukhari', hadith: 3585, url: 'https://sunnah.com/bukhari:3585' },
      moments: [
        { title: "المسجد على جذوع من نخل", text: sahih('bukhari', 3585, 240, 358), people: ['prophet-muhammad'] },
        { title: "صوت كصوت العشار", text: sahih('bukhari', 3585, 359, 532), people: ['prophet-muhammad'] },
      ],
    },
    {
      isnad: sahih('bukhari', 3583, 0, 235),
      source: { slug: 'sahih-al-bukhari', hadith: 3583, url: 'https://sunnah.com/bukhari:3583' },
      moments: [
        { title: "«فحن الجذع»", text: sahih('bukhari', 3583, 236, 598), people: ['prophet-muhammad'] },
      ],
    },
  ],
} satisfies CatalogEvent;

export default theTrunkThatWept;
