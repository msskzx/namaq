import { sahih } from '@/lib/catalog/sahihText';
import type { CatalogEvent } from '@/lib/catalog/types';

const theOpeningOfHisChest = {
  kind: 'EVENT',
  slug: 'the-opening-of-his-chest',
  name: "شق صدره ﷺ في صغره",
  nameTransliterated: "The opening of his chest as a boy",
  type: 'OTHER',
  fields: {},
  people: [{ person: 'prophet-muhammad' }],
  reports: [
    {
      isnad: sahih('muslim', 162, 4688, 4817),
      source: { slug: 'sahih-muslim', hadith: 162, url: 'https://sunnah.com/muslim:162' },
      moments: [
        { title: "«فشق عن قلبه»", text: sahih('muslim', 162, 4818, 5023), people: ['prophet-muhammad'] },
        { title: "غسله بماء زمزم", text: sahih('muslim', 162, 5024, 5126), people: ['prophet-muhammad'] },
        { title: "الغلمان يسعون إلى ظئره", text: sahih('muslim', 162, 5127, 5278), people: ['prophet-muhammad'] },
        { title: "أثر المخيط في صدره", text: sahih('muslim', 162, 5279, 5342), people: ['prophet-muhammad'] },
      ],
    },
  ],
} satisfies CatalogEvent;

export default theOpeningOfHisChest;
