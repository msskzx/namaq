import { sahih } from '@/lib/catalog/sahihText';
import type { CatalogEvent } from '@/lib/catalog/types';

/**
 * A man told Hudhayfah he would have fought beside the Prophet ﷺ; Hudhayfah told him of the night of the Confederates, cold
 * and windy, when the Prophet ﷺ asked three times for a man to bring news of the enemy and no one answered, then called him
 * by name; he walked as if in a warm bath, saw Abu Sufyan warming his back at the fire and did not shoot, remembering
 * «ولا تذعرهم علي», and came back and slept in the Prophet's cloak till morning: «قم يا نومان». Told from Sahih Muslim
 * 1788 (al-Jihad, the chapter on the battle of the Confederates), whole.
 */
const hudhayfahOnTheNightOfTheConfederates = {
  kind: 'EVENT',
  slug: 'hudhayfah-on-the-night-of-the-confederates',
  name: "حذيفة ليلة الأحزاب",
  nameTransliterated: "Hudhayfah on the night of the Confederates",
  type: 'OTHER',
  fields: {},
  people: [{ person: 'hudhayfah-ibn-al-yaman' }, { person: 'prophet-muhammad' }, { person: 'abu-sufyan-ibn-harb' }],
  tags: ['HIS_WORDS'],
  reports: [
    {
      isnad: sahih('muslim', 1788, 0, 191),
      source: { slug: 'sahih-muslim', hadith: 1788, url: 'https://sunnah.com/muslim:1788' },
      moments: [
        { title: "«أنت كنت تفعل ذلك؟»", text: sahih('muslim', 1788, 192, 349), people: ['hudhayfah-ibn-al-yaman', 'prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1788, 192, 217) },
            { text: sahih('muslim', 1788, 218, 298), speaker: { name: "رجل" }, lead: sahih('muslim', 1788, 218, 233) },
            { text: sahih('muslim', 1788, 299, 349), speaker: { person: "hudhayfah-ibn-al-yaman", name: "حذيفة" }, lead: sahih('muslim', 1788, 299, 318) },
          ] },
        { title: "«ألا رجل يأتينا بخبر القوم»", text: sahih('muslim', 1788, 350, 905), people: ['prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1788, 350, 453) },
            { text: sahih('muslim', 1788, 454, 569), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1788, 454, 479) },
            { text: sahih('muslim', 1788, 570, 613) },
            { text: sahih('muslim', 1788, 614, 715), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1788, 614, 625), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 305, quote: "ولم يكونوا ليختلفوا عما يدعوهم إليه ﷺ بهذه البشارة العظيمة ثلاث مرات", url: "https://shamela.ws/book/18268/7980" } },
            { text: sahih('muslim', 1788, 716, 759) },
            { text: sahih('muslim', 1788, 760, 861), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1788, 760, 771), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 305, quote: "ولم يكونوا ليختلفوا عما يدعوهم إليه ﷺ بهذه البشارة العظيمة ثلاث مرات", url: "https://shamela.ws/book/18268/7980" } },
            { text: sahih('muslim', 1788, 862, 905) },
          ] },
        { title: "«قم يا حذيفة فأتنا بخبر القوم»", text: sahih('muslim', 1788, 906, 1100), people: ['prophet-muhammad', 'hudhayfah-ibn-al-yaman'],
          turns: [
            { text: sahih('muslim', 1788, 906, 1026) },
            { text: sahih('muslim', 1788, 1027, 1100), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1788, 1027, 1032), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 306, quote: "(فذكرت) أي تذكرت بقلبي (قول رسول الله ﷺ ولا تذعرهم)", url: "https://shamela.ws/book/18268/7981" } },
          ] },
        { title: "«ولا تذعرهم علي»", text: sahih('muslim', 1788, 1101, 1418), people: ['hudhayfah-ibn-al-yaman', 'abu-sufyan-ibn-harb', 'prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1788, 1101, 1418) },
          ] },
        { title: "«قم يا نومان»", text: sahih('muslim', 1788, 1419, 1726), people: ['hudhayfah-ibn-al-yaman', 'prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1788, 1419, 1696) },
            { text: sahih('muslim', 1788, 1697, 1726), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1788, 1697, 1702), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 307, quote: "(فلما أصبحت قال) لي رسول الله ﷺ: (قم)", url: "https://shamela.ws/book/18268/7982" } },
          ] },
      ],
    },
  ],
} satisfies CatalogEvent;

export default hudhayfahOnTheNightOfTheConfederates;
