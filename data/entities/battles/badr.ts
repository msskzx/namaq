import names from '../battleNames.json';
import { legacyUnreviewed, type CatalogBattle } from '@/lib/catalog/types';

/**
 * He killed his own father here, so the SON relation is not in tension with
 * this.
 *
 * The year is no longer owed. It was carried from the old seed with no
 * citation until the sira's chapter four was read: that chapter is headed
 * سنة اثنتين من الهجرة, and al-Dhahabi dates the battle itself to the Friday
 * morning of the seventeenth of Ramadan. `sira/badr` cites both, so the value
 * moves off the legacy marker to a cited claim.
 */
const badr = {
  kind: 'BATTLE',
  slug: 'badr',
  name: names['badr'],
  place: { value: 'badr', claims: legacyUnreviewed },
  nameTransliterated: 'Battle of Badr',
  readings: [
    {
      text: 'وقيل كانوا ثلاثمائة وتسعة عشر، وقيل ثلاثمائة وخمسة عشر.',
      of: ['siyar-sira-sanah-2#a_badr_force_muslims_4', 'siyar-sira-sanah-2#a_badr_force_muslims_5'],
    },
    {
      text: 'وقيل كانوا ألفا، وعلى ذلك دل قول النبي صلى الله عليه وسلم لما أخبر أنهم ينحرون عشرا كل يوم: القوم ألف.',
      of: ['siyar-sira-sanah-2#a_badr_force_others_2'],
    },
    {
      text: 'وقال ابن إسحاق: استشهد أربعة من قريش وسبعة من الأنصار.',
      of: ['siyar-sira-sanah-2#a_badr_killed_muslims_2'],
    },
    {
      text: 'وقال ابن إسحاق: قتل من المشركين بضعة وأربعون، وكانت الأسارى أربعة وأربعين أسيرا.',
      of: ['siyar-sira-sanah-2#a_badr_killed_others_3'],
    },
  ],
  participants: [
    // Carried from the old seed when these people left it; no batch places
    // them here yet.
    { person: 'umar-ibn-al-khattab', isMuslim: true, claims: legacyUnreviewed },
  ],
  moments: [
    {
      title: 'عدة أهل بدر',
      isnad: 'وقال أبو إسحاق: سمعت البراء يقول:',
      quote: 'استصغرت أنا وابن عمر يوم بدر. وكنا -أصحاب محمد- نتحدث أن عدة أهل بدر ثلاثمائة وبضعة عشر، كعدة أصحاب طالوت الذين جازوا معه النهر، وما جازه إلا مؤمن.',
      source: { slug: 'siyar-alam-al-nubala-risalah', volume: 1, volumeLabel: 'السيرة 1', page: 324, url: 'https://shamela.ws/book/10906/461' },
      grading: 'أخرجه البخاري',
      people: ['al-baraa-ibn-azib'],
    },
    {
      title: 'الدعاء في القبة',
      isnad: 'وقال خالد, عن عكرمة، عن ابن عباس,',
      quote: 'أن النبي صلى الله عليه وسلم قال وهو في قبته يوم بدر: "اللهم إني أنشدك عهدك ووعدك، اللهم إن شئت لم تعبد بعد اليوم أبدا". فأخذ أبو بكر بيده فقال: حسبك حسبك يا رسول الله فقد ألححت على ربك؛ وهو في الدرع. فخرج وهو يقول: {سَيُهْزَمُ الْجَمْعُ وَيُوَلُّونَ الدُّبُرَ، بَلِ السَّاعَةُ مَوْعِدُهُمْ وَالسَّاعَةُ أَدْهَى وَأَمَرُّ} [القمر: ٤٥، ٤٦]',
      source: { slug: 'siyar-alam-al-nubala-risalah', volume: 1, volumeLabel: 'السيرة 1', page: 329, endPage: 330, url: 'https://shamela.ws/book/10906/466' },
      grading: 'أخرجه البخاري',
      people: ['prophet-muhammad', 'abu-bakr-as-siddiq'],
    },
    {
      title: 'المبارزة',
      isnad: 'أخبرنا أبو محمد عبد الخالق بن عبد السلام، وابنة عمه ست الأهل بنت علوان -سنة ثلاث وتسعين- وآخرون قالوا: حدثنا عبد الرحمن بن إبراهيم الفقيه، قال: أنبأتنا شهدة بنت أحمد، قالت: أخبرنا الحسين بن طلحة، قال: أخبرنا أبو عمر بعد الواحد بن مهدي، قال: حدثنا الحسين بن إسماعيل، قال: حدثنا محمود بن خداش، قال: حدثنا هشيم, قال: أخبرنا أبو هاشم، عن أبي مجلز، عن قيس بن عباد، قال:',
      quote: 'سمعت أبا ذر -رضي الله عنه- يقسم قسما: {هَذَانِ خَصْمَانِ اخْتَصَمُوا فِي رَبِّهِمْ} [الحج: ١٩] ، أنها نزلت في الذين برزوا يوم بدر: حمزة، وعلي، وعبيدة بن الحارث -رضي الله عنهم- وعتبة، وشيبة ابنا ربيعة، والوليد بن عتبة.',
      source: { slug: 'siyar-alam-al-nubala-risalah', volume: 1, volumeLabel: 'السيرة 1', page: 335, url: 'https://shamela.ws/book/10906/472' },
      grading: 'أخرجه البخاري',
      people: ['hamzah-ibn-abd-al-muttalib', 'ali-ibn-abi-talib', 'ubaydah-ibn-al-harith'],
    },
    {
      title: 'جبريل يوم بدر',
      isnad: 'وقال عكرمة، عن ابن عباس،',
      quote: 'أن النبي صلى الله عليه وسلم قال يوم بدر: "هذا جبريل آخذ برأس فرسه، عليه أداة الحرب".',
      source: { slug: 'siyar-alam-al-nubala-risalah', volume: 1, volumeLabel: 'السيرة 1', page: 331, url: 'https://shamela.ws/book/10906/468' },
      grading: 'أخرجه البخاري',
      people: ['prophet-muhammad'],
    },
    {
      title: 'تمرات عمير بن الحمام',
      isnad: 'وقال سليمان بن المغيرة، عن ثابت، عن أنس،',
      quote: 'أن رسول الله صلى الله عليه وسلم قال يوم بدر: "قوموا إلى جنة عرضها السموات والأرض". قال: يقول عمير بن الحمام الأنصاري: يا رسول الله عرضها السموات والأرض؟ فقال: "نعم". قال: بخ بخ! قال: "ما يحملك على قولك: بخ بخ"؟. قال: لا والله يا رسول الله إلا رجاء أن أكون من أهلها. قال: "فإنك من أهلها". فأخرج تميرات من قرنه فجعل يأكل منهن، ثم قال: لئن أنا حييت حتى آكل تمراتي هذه إنها لحياة طويلة فرمى بهن، ثم قاتل حتى قتل.',
      source: { slug: 'siyar-alam-al-nubala-risalah', volume: 1, volumeLabel: 'السيرة 1', page: 334, endPage: 335, url: 'https://shamela.ws/book/10906/471' },
      grading: 'أخرجه مسلم',
      people: ['umayr-ibn-al-humam', 'prophet-muhammad'],
    },
    {
      title: 'مقتل أبي جهل',
      isnad: 'وقال زهير بن معاوية: حدثنا سليمان التيمي، قال: حدثني أنس، عنه قال:',
      quote: 'قال رسول الله صلى الله عليه وسلم: من ينظر ما صنع أبو جهل؟ فانطلق ابن مسعود فوجده قد ضربه ابنا عفراء حتى برد. قال: أنت أبو جهل؟ فأخذ بلحيته. فقال: هل فوق رجل قتلتموه، أو قتله قومه؟',
      source: { slug: 'siyar-alam-al-nubala-risalah', volume: 1, volumeLabel: 'السيرة 1', page: 339, url: 'https://shamela.ws/book/10906/476' },
      grading: 'أخرجه البخاري ومسلم',
      people: ['abdullah-ibn-masud', 'abu-jahl-ibn-hisham'],
    },
    {
      title: 'الأسرى',
      isnad: 'وقال عمر بن يونس: حدثني عكرمة بن عمار، قال: حدثني أبو زميل، قال: حدثني ابن عباس، قال: حدثني عمر قال:',
      quote: 'لما كان يوم بدر، فذكر القصة. قال ابن عباس: فلما أسروا الأسارى قال رسول الله صلى الله عليه وسلم: "ما ترون في هؤلاء"؟. فقال أبو بكر: هم بنو العم والعشيرة، أرى أن تأخذ منهم فدية فتكون لنا قوة على الكفار، فعسى الله أن يهديهم إلى الإسلام فقال رسول الله صلى الله عليه وسلم: "ما ترى يابن الخطاب"؟. قلت: لا والله يا رسول الله لا أرى الذي رأى أبو بكر، ولكن أرى أن تمكنا فنضرب أعناقهم؛ فتمكن عليا من عقيل فيضرب عنقه، وتمكني من فلان؛ نسيب لعمر؛ فأضرب عنقه، فإن هؤلاء أئمة الكفر وصناديدها. فهوى رسول الله صلى الله عليه وسلم ما قال أبو بكر، ولم يهو ما قلت: فلما كان من الغد جئت، فإذا رسول الله صلى الله عليه وسلم وأبو بكر يبكيان, قلت: يا رسول الله أخبرني من أي شيء تبكيان، فإن وجدت بكاء بكيت وإلا تباكيت لبكائكما. فقال: "أبكي للذي عرض عليَّ أصحابك من أخذهم الفداء، لقد عرض عليَّ عذابهم أدنى من هذه الشجرة"؛ شجرة قريبة من نبي الله صلى الله عليه وسلم وأنزل الله تعالى: {مَا كَانَ لِنَبِيٍّ أَنْ يَكُونَ لَهُ أَسْرَى حَتَّى يُثْخِنَ فِي الْأَرْضِ} إلى قوله: {فَكُلُوا مِمَّا غَنِمْتُمْ حَلَالًا طَيِّبًا} [الأنفال: ٦٧-٦٩] ، فأحل الله لهم الغنيمة.',
      source: { slug: 'siyar-alam-al-nubala-risalah', volume: 1, volumeLabel: 'السيرة 1', page: 353, endPage: 354, url: 'https://shamela.ws/book/10906/490' },
      grading: 'أخرجه مسلم',
      people: ['umar-ibn-al-khattab', 'abu-bakr-as-siddiq', 'prophet-muhammad'],
    },
  ],
} satisfies CatalogBattle;

export default badr;
