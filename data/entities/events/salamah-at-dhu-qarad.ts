import { sahih } from '@/lib/catalog/sahihText';
import type { CatalogEvent } from '@/lib/catalog/types';

/**
 * Salamah ibn al-Akwa' pledged three times under the tree at al-Hudaybiyah and brought in four mushrikun at swordpoint; back
 * in Medina, when Abd al-Rahman al-Fazari raided the Prophet's camels he cried «يا صباحاه», ran after the raiders alone
 * shooting and chanting until he had taken back every camel and they threw down thirty cloaks and thirty spears; al-Akhram
 * and Abu Qatadah caught up, he kept the raiders from the water of Dhu Qarad, raced the Ansari back to Medina, and then went
 * out to Khaybar, where his uncle Amir fell and Ali killed Marhab. Told whole from Sahih Muslim 1807 (al-Jihad, the chapter on
 * the raid of Dhu Qarad), the fullest; then the short telling of the morning of Dhu Qarad, Sahih Muslim 1806 and Sahih
 * al-Bukhari 4194, folded. Salamah and his uncle Amir, Rabah, Abd al-Rahman al-Fazari, al-Akhram, Mikraz, Ibn Zunaym and
 * Marhab have no catalog subject and are not linked. In 1806 and 4194 the slave is «غلام لعبد الرحمن بن عوف», who is
 * linked by name.
 */
const salamahAtDhuQarad = {
  kind: 'EVENT',
  slug: 'salamah-at-dhu-qarad',
  name: "سلمة بن الأكوع يوم ذي قرد",
  nameTransliterated: "Salamah ibn al-Akwa' at Dhu Qarad",
  type: 'OTHER',
  fields: {},
  people: [{ person: 'prophet-muhammad' }, { person: 'talhah-ibn-ubaydullah' }, { person: 'abu-qatadah-al-ansari' }, { person: 'al-miqdad-ibn-amr' }, { person: 'bilal-ibn-rabah' }, { person: 'umar-ibn-al-khattab' }, { person: 'ali-ibn-abi-talib' }, { person: 'abdur-rahman-ibn-awf' }],
  tags: ['HIS_WORDS', 'REVEALED_ABOUT'],
  ayat: [
    {
      kind: 'REVEALED_ABOUT',
      from: '48:24',
      to: '48:24',
      evidence: [{ source: 'sahih-muslim', hadith: 1807, url: 'https://sunnah.com/muslim:1807', quote: sahih('muslim', 1807, 3219, 3365) }],
    },
  ],
  reports: [
    {
      isnad: sahih('muslim', 1807, 0, 477),
      source: { slug: 'sahih-muslim', hadith: 1807, url: 'https://sunnah.com/muslim:1807' },
      moments: [
        { title: "جاشت الركية", text: sahih('muslim', 1807, 478, 752), people: ['prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 478, 752) },
          ] },
        { title: "«بايع يا سلمة»", text: sahih('muslim', 1807, 753, 1452), people: ['prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 753, 942) },
            { text: sahih('muslim', 1807, 943, 973), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 943, 948), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 376, quote: "(وسط من الناس قال) لي رسول الله ﷺ: (بايعـ) ـني (يا سلمة", url: "https://shamela.ws/book/18268/8051" } },
            { text: sahih('muslim', 1807, 974, 1048), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 974, 987), teller: true },
            { text: sahih('muslim', 1807, 1049, 1066), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 1049, 1054), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 376, quote: "(قد بايعتك يا رسول الله في أول الناس قال) رسول الله ﷺ: (وأيضًا)", url: "https://shamela.ws/book/18268/8051" } },
            { text: sahih('muslim', 1807, 1067, 1256) },
            { text: sahih('muslim', 1807, 1257, 1298), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 1257, 1262), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 377, quote: "(قال) لي رسول الله ﷺ: (ألا تبايعني يا سلمة", url: "https://shamela.ws/book/18268/8052" } },
            { text: sahih('muslim', 1807, 1299, 1399), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 1299, 1313), teller: true },
            { text: sahih('muslim', 1807, 1400, 1417), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 1400, 1405), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 377, quote: "وفي أوسط الناس قال) لي رسول الله ﷺ (وأيضًا)", url: "https://shamela.ws/book/18268/8052" } },
            { text: sahih('muslim', 1807, 1418, 1452) },
          ] },
        { title: "«اللهم أبغني حبيبا هو أحب إلي من نفسي»", text: sahih('muslim', 1807, 1453, 1781), people: ['prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 1453, 1540) },
            { text: sahih('muslim', 1807, 1541, 1635), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 1541, 1554), teller: true },
            { text: sahih('muslim', 1807, 1636, 1781), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 1636, 1677) },
          ] },
        { title: "«لا يرفع أحد منكم رأسه إلا ضربت الذي فيه عيناه»", text: sahih('muslim', 1807, 1782, 2843), people: ['talhah-ibn-ubaydullah', 'prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 1782, 2707) },
            { text: sahih('muslim', 1807, 2708, 2843), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 2708, 2728), teller: true },
          ] },
        { title: "فعفا عنهم رسول الله ﷺ", text: sahih('muslim', 1807, 2844, 3400), people: ['prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 2844, 3081) },
            { text: sahih('muslim', 1807, 3082, 3182), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 3082, 3127) },
            { text: sahih('muslim', 1807, 3183, 3400) },
          ] },
        { title: "طليعة على الجبل", text: sahih('muslim', 1807, 3401, 3739), people: ['prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 3401, 3739) },
          ] },
        { title: "«يا صباحاه»", text: sahih('muslim', 1807, 3740, 4354), people: ['prophet-muhammad', 'talhah-ibn-ubaydullah'],
          turns: [
            { text: sahih('muslim', 1807, 3740, 4075) },
            { text: sahih('muslim', 1807, 4076, 4251), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 4076, 4091), teller: true },
            { text: sahih('muslim', 1807, 4252, 4354) },
          ] },
        { title: "«أنا ابن الأكوع، واليوم يوم الرضع»", text: sahih('muslim', 1807, 4355, 4854), people: [],
          turns: [
            { text: sahih('muslim', 1807, 4355, 4602) },
            { text: sahih('muslim', 1807, 4603, 4682), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 4603, 4616), teller: true },
            { text: sahih('muslim', 1807, 4683, 4854) },
          ] },
        { title: "آراما من الحجارة", text: sahih('muslim', 1807, 4855, 5399), people: ['prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 4855, 5399) },
          ] },
        { title: "«هل تعرفوني؟»", text: sahih('muslim', 1807, 5400, 6232), people: ['prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 5400, 5587) },
            { text: sahih('muslim', 1807, 5588, 5633), speaker: { name: "الفزاري" }, lead: sahih('muslim', 1807, 5588, 5608) },
            { text: sahih('muslim', 1807, 5634, 5772) },
            { text: sahih('muslim', 1807, 5773, 5828), speaker: { name: "الفزاري" }, lead: sahih('muslim', 1807, 5773, 5779), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 386, quote: "(قال) فلان الفزاري (فليقم إليه)", url: "https://shamela.ws/book/18268/8061" } },
            { text: sahih('muslim', 1807, 5829, 5932) },
            { text: sahih('muslim', 1807, 5933, 5965), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 5933, 5946), teller: true },
            { text: sahih('muslim', 1807, 5966, 5994) },
            { text: sahih('muslim', 1807, 5995, 6180), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 5995, 6008), teller: true },
            { text: sahih('muslim', 1807, 6181, 6213), speaker: { name: "أحدهم" }, lead: sahih('muslim', 1807, 6181, 6198) },
            { text: sahih('muslim', 1807, 6214, 6232) },
          ] },
        { title: "«فلا تحل بيني وبين الشهادة»", text: sahih('muslim', 1807, 6233, 6832), people: ['prophet-muhammad', 'abu-qatadah-al-ansari', 'al-miqdad-ibn-amr'],
          turns: [
            { text: sahih('muslim', 1807, 6233, 6560) },
            { text: sahih('muslim', 1807, 6561, 6662), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 6561, 6568), teller: true },
            { text: sahih('muslim', 1807, 6663, 6832), speaker: { name: "الأخرم" }, lead: sahih('muslim', 1807, 6663, 6669), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 388, quote: "لي الأخرم: (يا سلمة إن كنت تؤمن", url: "https://shamela.ws/book/18268/8063" } },
          ] },
        { title: "طعنه أبو قتادة فقتله", text: sahih('muslim', 1807, 6833, 7106), people: ['abu-qatadah-al-ansari', 'prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 6833, 7106) },
          ] },
        { title: "«أكوعه بكرة»", text: sahih('muslim', 1807, 7107, 7976), people: ['prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 7107, 7670) },
            { text: sahih('muslim', 1807, 7671, 7750), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 7671, 7684), teller: true },
            { text: sahih('muslim', 1807, 7751, 7802), speaker: { name: "ذلك الرجل" }, lead: sahih('muslim', 1807, 7751, 7757), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 390, quote: "الرضع قال) ذلك الرجل: (يا ثكلته أمه)", url: "https://shamela.ws/book/18268/8065" } },
            { text: sahih('muslim', 1807, 7803, 7867), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 7803, 7816), teller: true },
            { text: sahih('muslim', 1807, 7868, 7976) },
          ] },
        { title: "«يا سلمة! أتراك كنت فاعلا؟»", text: sahih('muslim', 1807, 7977, 9042), people: ['prophet-muhammad', 'bilal-ibn-rabah'],
          turns: [
            { text: sahih('muslim', 1807, 7977, 8470) },
            { text: sahih('muslim', 1807, 8471, 8631), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 8471, 8484), teller: true },
            { text: sahih('muslim', 1807, 8632, 8763), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 8632, 8720) },
            { text: sahih('muslim', 1807, 8764, 8801), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 8764, 8771), teller: true },
            { text: sahih('muslim', 1807, 8802, 8862), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 8802, 8809), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 392, quote: "(فقال) رسول الله ﷺ: (إنهم الآن ليقرون)", url: "https://shamela.ws/book/18268/8067" } },
            { text: sahih('muslim', 1807, 8863, 8987), speaker: { name: "رجل من غطفان" }, lead: sahih('muslim', 1807, 8863, 8909) },
            { text: sahih('muslim', 1807, 8988, 9042) },
          ] },
        { title: "«كان خير فرساننا اليوم أبو قتادة»", text: sahih('muslim', 1807, 9043, 9392), people: ['prophet-muhammad', 'abu-qatadah-al-ansari'],
          turns: [
            { text: sahih('muslim', 1807, 9043, 9174), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 9043, 9087) },
            { text: sahih('muslim', 1807, 9175, 9392) },
          ] },
        { title: "«ألا مسابق إلى المدينة؟»", text: sahih('muslim', 1807, 9393, 9851), people: ['prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 9393, 9427) },
            { text: sahih('muslim', 1807, 9428, 9570), speaker: { name: "رجل من الأنصار" }, lead: sahih('muslim', 1807, 9428, 9513) },
            { text: sahih('muslim', 1807, 9571, 9630) },
            { text: sahih('muslim', 1807, 9631, 9687), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 9631, 9638), teller: true },
            { text: sahih('muslim', 1807, 9688, 9738), speaker: { name: "الرجل" }, lead: sahih('muslim', 1807, 9688, 9694), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 393, quote: "شريفًا قال) الرجل (لا)", url: "https://shamela.ws/book/18268/8068" } },
            { text: sahih('muslim', 1807, 9739, 9831), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 9739, 9752), teller: true },
            { text: sahih('muslim', 1807, 9832, 9851), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 9832, 9837), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 394, quote: "(قال) رسول الله ﷺ: (إن شئت)", url: "https://shamela.ws/book/18268/8069" } },
          ] },
        { title: "فسبقته إلى المدينة", text: sahih('muslim', 1807, 9852, 10253), people: [],
          turns: [
            { text: sahih('muslim', 1807, 9852, 9883), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 9852, 9865), teller: true },
            { text: sahih('muslim', 1807, 9884, 10151) },
            { text: sahih('muslim', 1807, 10152, 10191), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 10152, 10165), teller: true },
            { text: sahih('muslim', 1807, 10192, 10213), speaker: { name: "الرجل" }, lead: sahih('muslim', 1807, 10192, 10198), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 395, quote: "(قال) الرجل (أنا أظن)", url: "https://shamela.ws/book/18268/8070" } },
            { text: sahih('muslim', 1807, 10214, 10253) },
          ] },
        { title: "«غفر لك ربك»", text: sahih('muslim', 1807, 10254, 10918), people: ['prophet-muhammad', 'umar-ibn-al-khattab'],
          turns: [
            { text: sahih('muslim', 1807, 10254, 10366) },
            { text: sahih('muslim', 1807, 10367, 10619), speaker: { name: "عامر" }, lead: sahih('muslim', 1807, 10367, 10421) },
            { text: sahih('muslim', 1807, 10620, 10659), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 10620, 10645) },
            { text: sahih('muslim', 1807, 10660, 10681), speaker: { name: "عامر" }, lead: sahih('muslim', 1807, 10660, 10666), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 395, quote: "(قال) عمي: (أنا عامر)", url: "https://shamela.ws/book/18268/8070" } },
            { text: sahih('muslim', 1807, 10682, 10709), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 10682, 10687), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 395, quote: "(قال) رسول الله ﷺ: (غفر لك ربك", url: "https://shamela.ws/book/18268/8070" } },
            { text: sahih('muslim', 1807, 10710, 10794) },
            { text: sahih('muslim', 1807, 10795, 10918), speaker: { person: "umar-ibn-al-khattab", name: "عمر بن الخطاب" }, lead: sahih('muslim', 1807, 10795, 10861) },
          ] },
        { title: "«بل له أجره مرتين»", text: sahih('muslim', 1807, 10919, 11820), people: ['prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 10919, 11132), speaker: { name: "مرحب" }, lead: sahih('muslim', 1807, 10919, 11018) },
            { text: sahih('muslim', 1807, 11133, 11253), speaker: { name: "عامر" }, lead: sahih('muslim', 1807, 11133, 11178) },
            { text: sahih('muslim', 1807, 11254, 11446) },
            { text: sahih('muslim', 1807, 11447, 11568), speaker: { name: "نفر من أصحاب النبي ﷺ" }, lead: sahih('muslim', 1807, 11447, 11528) },
            { text: sahih('muslim', 1807, 11569, 11616) },
            { text: sahih('muslim', 1807, 11617, 11671), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 11617, 11626), teller: true },
            { text: sahih('muslim', 1807, 11672, 11716), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 11672, 11695) },
            { text: sahih('muslim', 1807, 11717, 11754), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 11717, 11730), teller: true },
            { text: sahih('muslim', 1807, 11755, 11820), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 11755, 11760), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 397, quote: "(ناس من أصحابك قال) رسول الله ﷺ: (كذب", url: "https://shamela.ws/book/18268/8072" } },
          ] },
        { title: "«أنا الذي سمتني أمي حيدره»", text: sahih('muslim', 1807, 11821, 12679), people: ['prophet-muhammad', 'ali-ibn-abi-talib'],
          turns: [
            { text: sahih('muslim', 1807, 11821, 11870) },
            { text: sahih('muslim', 1807, 11871, 11977) },
            { text: sahih('muslim', 1807, 11978, 12144) },
            { text: sahih('muslim', 1807, 12145, 12285), speaker: { name: "مرحب" }, lead: sahih('muslim', 1807, 12145, 12171) },
            { text: sahih('muslim', 1807, 12286, 12430), speaker: { person: "ali-ibn-abi-talib", name: "علي" }, lead: sahih('muslim', 1807, 12286, 12302) },
            { text: sahih('muslim', 1807, 12431, 12679) },
          ] },
      ],
    },
    {
      isnad: sahih('muslim', 1806, 0, 156),
      source: { slug: 'sahih-muslim', hadith: 1806, url: 'https://sunnah.com/muslim:1806' },
      moments: [
        { title: "«يا صباحاه»", text: sahih('muslim', 1806, 157, 505), people: ['abdur-rahman-ibn-awf', 'prophet-muhammad'] },
        { title: "«أنا ابن الأكوع»", text: sahih('muslim', 1806, 506, 834), people: [] },
        { title: "«يا ابن الأكوع! ملكت فأسجح»", text: sahih('muslim', 1806, 835, 1143), people: ['prophet-muhammad'] },
      ],
    },
    {
      isnad: sahih('bukhari', 4194, 0, 139),
      source: { slug: 'sahih-al-bukhari', hadith: 4194, url: 'https://sunnah.com/bukhari:4194' },
      moments: [
        { title: "«يا صباحاه»", text: sahih('bukhari', 4194, 140, 493), people: ['abdur-rahman-ibn-awf', 'prophet-muhammad'] },
        { title: "«أنا ابن الأكوع»", text: sahih('bukhari', 4194, 494, 810), people: [] },
        { title: "«يا ابن الأكوع ملكت، فأسجح»", text: sahih('bukhari', 4194, 811, 1115), people: ['prophet-muhammad'] },
      ],
    },
  ],
} satisfies CatalogEvent;

export default salamahAtDhuQarad;
