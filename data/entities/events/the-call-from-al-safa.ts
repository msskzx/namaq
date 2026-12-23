import { sahih } from '@/lib/catalog/sahihText';
import type { CatalogEvent } from '@/lib/catalog/types';

const theCallFromAlSafa = {
  kind: 'EVENT',
  slug: 'the-call-from-al-safa',
  name: "نداؤه ﷺ على الصفا",
  nameTransliterated: "His call from al-Safa",
  type: 'OTHER',
  fields: {},
  people: [{ person: 'prophet-muhammad' }, { person: 'abu-lahab-ibn-abd-al-muttalib' }, { person: 'al-abbas-ibn-abd-al-muttalib' }, { person: 'safiyyah-bint-abd-al-muttalib' }, { person: 'fatimah-bint-muhammad' }],
  tags: ['REVEALED_ABOUT'],
  ayat: [
    {
      kind: 'REVEALED_ABOUT',
      about: 'abu-lahab-ibn-abd-al-muttalib',
      from: '111:1',
      to: '111:2',
      evidence: [{ source: 'sahih-al-bukhari', hadith: 4770, url: 'https://sunnah.com/bukhari:4770', quote: sahih('bukhari', 4770, 758, 926) }],
    },
  ],
  reports: [
    {
      isnad: sahih('bukhari', 4770, 0, 196),
      source: { slug: 'sahih-al-bukhari', hadith: 4770, url: 'https://sunnah.com/bukhari:4770' },
      moments: [
        { title: "صعد على الصفا", text: sahih('bukhari', 4770, 197, 384), people: ['prophet-muhammad'] },
        { title: "اجتمعت قريش", text: sahih('bukhari', 4770, 385, 511), people: ['abu-lahab-ibn-abd-al-muttalib'] },
        { title: "«ما جربنا عليك إلا صدقا»", text: sahih('bukhari', 4770, 512, 757), people: ['prophet-muhammad'] },
        { title: "﴿تبت يدا أبي لهب وتب﴾", text: sahih('bukhari', 4770, 758, 926), people: ['abu-lahab-ibn-abd-al-muttalib'] },
      ],
    },
    {
      isnad: sahih('bukhari', 4971, 0, 187),
      source: { slug: 'sahih-al-bukhari', hadith: 4971, url: 'https://sunnah.com/bukhari:4971' },
      moments: [
        { title: "«يا صباحاه»", text: sahih('bukhari', 4971, 188, 402), people: ['prophet-muhammad'] },
        { title: "«ما جربنا عليك كذبا»", text: sahih('bukhari', 4971, 403, 625), people: ['prophet-muhammad'] },
        { title: "﴿تبت يدا أبي لهب وتب﴾", text: sahih('bukhari', 4971, 626, 873), people: ['abu-lahab-ibn-abd-al-muttalib'] },
      ],
    },
    {
      isnad: sahih('bukhari', 4771, 0, 186),
      source: { slug: 'sahih-al-bukhari', hadith: 4771, url: 'https://sunnah.com/bukhari:4771' },
      moments: [
        { title: "«اشتروا أنفسكم»", text: sahih('bukhari', 4771, 187, 791), people: ['prophet-muhammad', 'al-abbas-ibn-abd-al-muttalib', 'safiyyah-bint-abd-al-muttalib', 'fatimah-bint-muhammad'] },
      ],
    },
  ],
} satisfies CatalogEvent;

export default theCallFromAlSafa;
