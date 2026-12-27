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
        { title: "«هل تعرفوني؟»", text: sahih('muslim', 1807, 5400, 6233), people: ['prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 5400, 5587) },
            { text: sahih('muslim', 1807, 5588, 5633), speaker: { name: "الفزاري" }, lead: sahih('muslim', 1807, 5588, 5608) },
            { text: sahih('muslim', 1807, 5634, 5773) },
            { text: sahih('muslim', 1807, 5774, 5829), speaker: { name: "الفزاري" }, lead: sahih('muslim', 1807, 5774, 5780), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 386, quote: "(قال) فلان الفزاري (فليقم إليه)", url: "https://shamela.ws/book/18268/8061" } },
            { text: sahih('muslim', 1807, 5830, 5933) },
            { text: sahih('muslim', 1807, 5934, 5966), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 5934, 5947), teller: true },
            { text: sahih('muslim', 1807, 5967, 5995) },
            { text: sahih('muslim', 1807, 5996, 6181), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 5996, 6009), teller: true },
            { text: sahih('muslim', 1807, 6182, 6214), speaker: { name: "أحدهم" }, lead: sahih('muslim', 1807, 6182, 6199) },
            { text: sahih('muslim', 1807, 6215, 6233) },
          ] },
        { title: "«فلا تحل بيني وبين الشهادة»", text: sahih('muslim', 1807, 6234, 6833), people: ['prophet-muhammad', 'abu-qatadah-al-ansari', 'al-miqdad-ibn-amr'],
          turns: [
            { text: sahih('muslim', 1807, 6234, 6561) },
            { text: sahih('muslim', 1807, 6562, 6663), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 6562, 6569), teller: true },
            { text: sahih('muslim', 1807, 6664, 6833), speaker: { name: "الأخرم" }, lead: sahih('muslim', 1807, 6664, 6670), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 388, quote: "لي الأخرم: (يا سلمة إن كنت تؤمن", url: "https://shamela.ws/book/18268/8063" } },
          ] },
        { title: "طعنه أبو قتادة فقتله", text: sahih('muslim', 1807, 6834, 7107), people: ['abu-qatadah-al-ansari', 'prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 6834, 7107) },
          ] },
        { title: "«أكوعه بكرة»", text: sahih('muslim', 1807, 7108, 7977), people: ['prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 7108, 7671) },
            { text: sahih('muslim', 1807, 7672, 7751), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 7672, 7685), teller: true },
            { text: sahih('muslim', 1807, 7752, 7803), speaker: { name: "ذلك الرجل" }, lead: sahih('muslim', 1807, 7752, 7758), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 390, quote: "الرضع قال) ذلك الرجل: (يا ثكلته أمه)", url: "https://shamela.ws/book/18268/8065" } },
            { text: sahih('muslim', 1807, 7804, 7868), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 7804, 7817), teller: true },
            { text: sahih('muslim', 1807, 7869, 7977) },
          ] },
        { title: "«يا سلمة! أتراك كنت فاعلا؟»", text: sahih('muslim', 1807, 7978, 9043), people: ['prophet-muhammad', 'bilal-ibn-rabah'],
          turns: [
            { text: sahih('muslim', 1807, 7978, 8471) },
            { text: sahih('muslim', 1807, 8472, 8632), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 8472, 8485), teller: true },
            { text: sahih('muslim', 1807, 8633, 8764), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 8633, 8721) },
            { text: sahih('muslim', 1807, 8765, 8802), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 8765, 8772), teller: true },
            { text: sahih('muslim', 1807, 8803, 8863), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 8803, 8810), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 392, quote: "(فقال) رسول الله ﷺ: (إنهم الآن ليقرون)", url: "https://shamela.ws/book/18268/8067" } },
            { text: sahih('muslim', 1807, 8864, 8988), speaker: { name: "رجل من غطفان" }, lead: sahih('muslim', 1807, 8864, 8910) },
            { text: sahih('muslim', 1807, 8989, 9043) },
          ] },
        { title: "«كان خير فرساننا اليوم أبو قتادة»", text: sahih('muslim', 1807, 9044, 9393), people: ['prophet-muhammad', 'abu-qatadah-al-ansari'],
          turns: [
            { text: sahih('muslim', 1807, 9044, 9175), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 9044, 9088) },
            { text: sahih('muslim', 1807, 9176, 9393) },
          ] },
        { title: "«ألا مسابق إلى المدينة؟»", text: sahih('muslim', 1807, 9394, 9845), people: ['prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 9394, 9428) },
            { text: sahih('muslim', 1807, 9429, 9571), speaker: { name: "رجل من الأنصار" }, lead: sahih('muslim', 1807, 9429, 9514) },
            { text: sahih('muslim', 1807, 9572, 9631) },
            { text: sahih('muslim', 1807, 9632, 9688), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 9632, 9639), teller: true },
            { text: sahih('muslim', 1807, 9689, 9739), speaker: { name: "الرجل" }, lead: sahih('muslim', 1807, 9689, 9695), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 393, quote: "شريفًا قال) الرجل (لا)", url: "https://shamela.ws/book/18268/8068" } },
            { text: sahih('muslim', 1807, 9740, 9825), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 9740, 9753), teller: true },
            { text: sahih('muslim', 1807, 9826, 9845), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 9826, 9831), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 394, quote: "(قال) رسول الله ﷺ: (إن شئت)", url: "https://shamela.ws/book/18268/8069" } },
          ] },
        { title: "فسبقته إلى المدينة", text: sahih('muslim', 1807, 9846, 10247), people: [],
          turns: [
            { text: sahih('muslim', 1807, 9846, 9877), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 9846, 9859), teller: true },
            { text: sahih('muslim', 1807, 9878, 10145) },
            { text: sahih('muslim', 1807, 10146, 10185), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 10146, 10159), teller: true },
            { text: sahih('muslim', 1807, 10186, 10207), speaker: { name: "الرجل" }, lead: sahih('muslim', 1807, 10186, 10192), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 395, quote: "(قال) الرجل (أنا أظن)", url: "https://shamela.ws/book/18268/8070" } },
            { text: sahih('muslim', 1807, 10208, 10247) },
          ] },
        { title: "«غفر لك ربك»", text: sahih('muslim', 1807, 10248, 10912), people: ['prophet-muhammad', 'umar-ibn-al-khattab'],
          turns: [
            { text: sahih('muslim', 1807, 10248, 10360) },
            { text: sahih('muslim', 1807, 10361, 10613), speaker: { name: "عامر" }, lead: sahih('muslim', 1807, 10361, 10415) },
            { text: sahih('muslim', 1807, 10614, 10653), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 10614, 10639) },
            { text: sahih('muslim', 1807, 10654, 10675), speaker: { name: "عامر" }, lead: sahih('muslim', 1807, 10654, 10660), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 395, quote: "(قال) عمي: (أنا عامر)", url: "https://shamela.ws/book/18268/8070" } },
            { text: sahih('muslim', 1807, 10676, 10703), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 10676, 10681), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 395, quote: "(قال) رسول الله ﷺ: (غفر لك ربك", url: "https://shamela.ws/book/18268/8070" } },
            { text: sahih('muslim', 1807, 10704, 10788) },
            { text: sahih('muslim', 1807, 10789, 10912), speaker: { person: "umar-ibn-al-khattab", name: "عمر بن الخطاب" }, lead: sahih('muslim', 1807, 10789, 10855) },
          ] },
        { title: "«بل له أجره مرتين»", text: sahih('muslim', 1807, 10913, 11814), people: ['prophet-muhammad'],
          turns: [
            { text: sahih('muslim', 1807, 10913, 11126), speaker: { name: "مرحب" }, lead: sahih('muslim', 1807, 10913, 11012) },
            { text: sahih('muslim', 1807, 11127, 11247), speaker: { name: "عامر" }, lead: sahih('muslim', 1807, 11127, 11172) },
            { text: sahih('muslim', 1807, 11248, 11440) },
            { text: sahih('muslim', 1807, 11441, 11562), speaker: { name: "نفر من أصحاب النبي ﷺ" }, lead: sahih('muslim', 1807, 11441, 11522) },
            { text: sahih('muslim', 1807, 11563, 11610) },
            { text: sahih('muslim', 1807, 11611, 11665), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 11611, 11620), teller: true },
            { text: sahih('muslim', 1807, 11666, 11710), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 11666, 11689) },
            { text: sahih('muslim', 1807, 11711, 11748), speaker: { name: "سلمة" }, lead: sahih('muslim', 1807, 11711, 11724), teller: true },
            { text: sahih('muslim', 1807, 11749, 11814), speaker: { person: "prophet-muhammad", name: "رسول الله ﷺ" }, lead: sahih('muslim', 1807, 11749, 11754), witness: { source: "kawkab-wahhaj", volume: 19, volumeLabel: "19", page: 397, quote: "(ناس من أصحابك قال) رسول الله ﷺ: (كذب", url: "https://shamela.ws/book/18268/8072" } },
          ] },
        { title: "«أنا الذي سمتني أمي حيدره»", text: sahih('muslim', 1807, 11815, 12673), people: ['prophet-muhammad', 'ali-ibn-abi-talib'],
          turns: [
            { text: sahih('muslim', 1807, 11815, 11864) },
            { text: sahih('muslim', 1807, 11865, 11971) },
            { text: sahih('muslim', 1807, 11972, 12138) },
            { text: sahih('muslim', 1807, 12139, 12279), speaker: { name: "مرحب" }, lead: sahih('muslim', 1807, 12139, 12165) },
            { text: sahih('muslim', 1807, 12280, 12424), speaker: { person: "ali-ibn-abi-talib", name: "علي" }, lead: sahih('muslim', 1807, 12280, 12296) },
            { text: sahih('muslim', 1807, 12425, 12673) },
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
