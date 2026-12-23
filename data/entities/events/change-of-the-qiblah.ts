import { sahih } from '@/lib/catalog/sahihText';
import type { CatalogEvent } from '@/lib/catalog/types';

// Rajab of year two, which the chapter gives with an أو قريبا منه the model
// cannot hold; only the year goes in the field.
const changeOfTheQiblah = {
  kind: 'EVENT',
  slug: 'change-of-the-qiblah',
  name: 'تحويل القبلة',
  nameTransliterated: 'The Change of the Qiblah',
  type: 'OTHER',
  fields: {
    description: { value: 'وصرفت القبلة في رجب، أو قريبا منه.', claims: ['sira/qiblah'] },
  },
  people: [{ person: 'prophet-muhammad', claims: ['sira/qiblah'] }],
  tags: ['REVEALED_ABOUT'],
  ayat: [
    {
      kind: 'REVEALED_ABOUT',
      from: '2:144',
      to: '2:144',
      evidence: [{ source: 'sahih-al-bukhari', hadith: 399, url: 'https://sunnah.com/bukhari:399', quote: sahih('bukhari', 399, 310, 374) }],
    },
    {
      kind: 'REVEALED_ABOUT',
      from: '2:142',
      to: '2:142',
      evidence: [{ source: 'sahih-al-bukhari', hadith: 399, url: 'https://sunnah.com/bukhari:399', quote: sahih('bukhari', 399, 407, 604) }],
    },
    {
      kind: 'REVEALED_ABOUT',
      from: '2:143',
      to: '2:143',
      evidence: [{ source: 'sahih-al-bukhari', hadith: 40, url: 'https://sunnah.com/bukhari:40', quote: sahih('bukhari', 40, 938, 1118) }],
    },
  ],
  reports: [
    {
      isnad: sahih('bukhari', 40, 0, 110),
      source: { slug: 'sahih-al-bukhari', hadith: 40, url: 'https://sunnah.com/bukhari:40' },
      moments: [
        { title: "قبل بيت المقدس", text: sahih('bukhari', 40, 111, 394), people: ['prophet-muhammad'] },
        { title: "«فداروا كما هم قبل البيت»", text: sahih('bukhari', 40, 395, 687), people: ['prophet-muhammad'] },
        { title: "أنكروا ذلك", text: sahih('bukhari', 40, 688, 856), people: ['prophet-muhammad'] },
        { title: "﴿وما كان الله ليضيع إيمانكم﴾", text: sahih('bukhari', 40, 857, 1118), people: [] },
      ],
    },
    {
      isnad: sahih('bukhari', 399, 0, 142),
      source: { slug: 'sahih-al-bukhari', hadith: 399, url: 'https://sunnah.com/bukhari:399' },
      moments: [
        { title: "﴿قد نرى تقلب وجهك في السماء﴾", text: sahih('bukhari', 399, 143, 406), people: ['prophet-muhammad'] },
        { title: "﴿ما ولاهم عن قبلتهم﴾", text: sahih('bukhari', 399, 407, 604), people: [] },
        { title: "شهد أنه صلى نحو الكعبة", text: sahih('bukhari', 399, 605, 923), people: ['prophet-muhammad'] },
      ],
    },
  ],
} satisfies CatalogEvent;

export default changeOfTheQiblah;
