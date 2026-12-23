import { sahih } from '@/lib/catalog/sahihText';
import type { CatalogEvent } from '@/lib/catalog/types';

const theRevelationOfAlMuddaththir = {
  kind: 'EVENT',
  slug: 'the-revelation-of-al-muddaththir',
  name: "نزول «يا أيها المدثر»",
  nameTransliterated: "The revelation of al-Muddaththir",
  type: 'OTHER',
  fields: {},
  people: [{ person: 'prophet-muhammad' }, { person: 'khadijah-bint-khuwaylid' }],
  tags: ['REVEALED_ABOUT'],
  ayat: [
    {
      kind: 'REVEALED_ABOUT',
      from: '74:1',
      to: '74:5',
      evidence: [{ source: 'sahih-al-bukhari', hadith: 4926, url: 'https://sunnah.com/bukhari:4926', quote: sahih('bukhari', 4926, 551, 634) }],
    },
  ],
  reports: [
    {
      isnad: sahih('bukhari', 4926, 0, 173),
      source: { slug: 'sahih-al-bukhari', hadith: 4926, url: 'https://sunnah.com/bukhari:4926' },
      moments: [
        { title: "صوت من السماء", text: sahih('bukhari', 4926, 174, 330), people: ['prophet-muhammad'] },
        { title: "الملك بين السماء والأرض", text: sahih('bukhari', 4926, 331, 483), people: ['prophet-muhammad'] },
        { title: "«زملوني زملوني»", text: sahih('bukhari', 4926, 484, 550), people: ['prophet-muhammad'] },
        { title: "﴿يا أيها المدثر﴾", text: sahih('bukhari', 4926, 551, 720), people: ['prophet-muhammad'] },
      ],
    },
    {
      isnad: sahih('bukhari', 4922, 0, 104),
      source: { slug: 'sahih-al-bukhari', hadith: 4922, url: 'https://sunnah.com/bukhari:4922' },
      moments: [
        { title: "أول ما نزل من القرآن", text: sahih('bukhari', 4922, 105, 416), people: [] },
        { title: "«جاورت بحراء»", text: sahih('bukhari', 4922, 417, 777), people: ['prophet-muhammad'] },
        { title: "«دثروني»", text: sahih('bukhari', 4922, 778, 1000), people: ['prophet-muhammad', 'khadijah-bint-khuwaylid'] },
      ],
    },
  ],
} satisfies CatalogEvent;

export default theRevelationOfAlMuddaththir;
