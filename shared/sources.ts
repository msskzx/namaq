import { GALAXY_PAPERS } from './scenes/galaxy';

export type SourceGroup = 'books' | 'quran' | 'data' | 'fonts' | 'code';
export type Bi = { ar: string; en: string };
export type SourceUse = Bi & { href?: string };
export type Source = {
  id: string;
  group: SourceGroup;
  title: Bi;
  author?: Bi;
  edition?: string;
  link: { url: string; label: string };
  licence: Bi;
  uses: SourceUse[];
  shelf?: string;
  files?: string[];
  websiteOnly?: true;
};

export const GROUPS: { group: SourceGroup; title: Bi }[] = [
  { group: 'books', title: { ar: 'الكتب', en: 'Books' } },
  { group: 'quran', title: { ar: 'نص القرآن', en: 'Quran text' } },
  { group: 'data', title: { ar: 'البيانات', en: 'Data' } },
  { group: 'fonts', title: { ar: 'الخطوط', en: 'Fonts' } },
  { group: 'code', title: { ar: 'المكتبات البرمجية', en: 'Code libraries' } },
];

export const shamela = (id: number) => ({ url: `https://shamela.ws/book/${id}`, label: 'المكتبة الشاملة' });

const PUBLIC_DOMAIN: Bi = {
  ar: 'نص المؤلف في الملك العام. نقتبس منه ونحيل إلى النسخة الرقمية، ولا ننشر الكتاب ولا تحقيقه.',
  en: 'The author’s text is in the public domain. We quote it and link to the digital edition; we do not publish the book or its editor’s apparatus.',
};

export const USE = {
  order: { ar: 'ترتيب السور ومقاصدها', en: 'surah order and aims', href: '/quran/order' },
  orderViews: { ar: 'أقوال العلماء في ترتيب السور', en: 'scholars on the order of the surahs' },
  openings: { ar: 'فواتح السور', en: 'surah openings', href: '/quran/openings' },
  oaths: { ar: 'الأقسام في القرآن', en: 'oaths in the Quran', href: '/quran/oaths' },
  iltifat: { ar: 'مشاهد: أمثلة مختارة', en: 'scenes: chosen examples', href: '/quran/lataif' },
  darkSea: { ar: 'مشاهد: ظلمات البحر في تطبيق الهاتف', en: 'scenes: the dark sea, in the phone app' },
  wordBooks: { ar: 'مادة الكلمة في المعجم، في تطبيق الهاتف', en: 'a word’s dictionary entry, in the phone app' },
  rahman: { ar: 'مشاهد: «الرحمن» في تطبيق الهاتف', en: 'scenes: «al-Rahman», in the phone app' },
  drawn: { ar: 'مشاهد: الآيات المرسومة، في تطبيق الهاتف', en: 'scenes: the drawn ayat, in the phone app' },
  umar: { ar: 'مشاهد: عمر بن الخطاب، في تطبيق الهاتف', en: 'scenes: Umar ibn al-Khattab, in the phone app' },
  caliphs: { ar: 'مشاهد: أبو بكر وعثمان وعلي، في تطبيق الهاتف', en: 'scenes: Abu Bakr, Uthman and Ali, in the phone app' },
  galaxy: { ar: 'مشاهد: رسم المجرة في «الرحمن»، في تطبيق الهاتف', en: 'scenes: the galaxy drawing in «al-Rahman», in the phone app' },
  branches: { ar: 'شواهد المتشابه في الفروع', en: 'the cited cases in branches', href: '/quran/branches' },
  told: { ar: 'قصص الأنبياء في تطبيق الهاتف', en: 'the prophets’ stories, in the phone app' },
  prophets: { ar: 'ترتيب الأنبياء في قصصهم', en: 'the order of the prophets’ stories', href: '/quran/prophets' },
  qiraat: { ar: 'القراءات', en: 'the readings', href: '/quran/qiraat' },
  reader: { ar: 'المصحف', en: 'the mushaf reader', href: '/quran/read' },
  tajweed: { ar: 'ألوان التجويد في تطبيق الهاتف', en: 'the tajweed colours in the phone app' },
  tafsir: { ar: 'التفسير في المصحف', en: 'the tafsir in the mushaf reader', href: '/quran/read' },
  topics: { ar: 'موضوعات السور في المصحف', en: 'surah topics in the mushaf reader', href: '/quran/read' },
  irab: { ar: 'إعراب الكلمة في المصحف', en: 'word grammar (i‘rab) in the mushaf reader', href: '/quran/read' },
  books: { ar: 'قارئ الكتب', en: 'the book reader', href: '/quran/books' },
  balagha: { ar: 'البلاغة في المصحف', en: 'rhetoric (balagha) in the mushaf reader', href: '/quran/read' },
  balaghaTerms: { ar: 'مصطلحات البلاغة في تطبيق الهاتف', en: 'balagha terms in the phone app' },
  meaning: { ar: 'معنى الكلمة في المصحف', en: 'word meanings in the mushaf reader', href: '/quran/read' },
  meaningQuiz: { ar: 'اختبار «ما المعنى؟»', en: 'the «what does it mean?» quiz', href: '/quizzes' },
  tafsirQuiz: { ar: 'اختبار «لأي آية هذا التفسير؟»', en: 'the «which ayah is this tafsir on?» quiz', href: '/quizzes' },
  balaghaQuiz: { ar: 'اختبار «ما الأسلوب؟»', en: 'the «which style?» quiz', href: '/quizzes' },
  irabQuiz: { ar: 'اختبار «ما إعرابها؟»', en: 'the «what is its i‘rab?» quiz', href: '/quizzes' },
  qiraatQuiz: { ar: 'اختبار «كيف يقرؤها؟»', en: 'the «how does he read it?» quiz', href: '/quizzes' },
  qiraatWhoQuiz: { ar: 'اختبار «مَن يقرأ هكذا؟»', en: 'the «who reads it so?» quiz', href: '/quizzes' },
  words: { ar: 'عدد الكلمات والكلمات المتقابلة', en: 'word counts and opposite words', href: '/quran/words' },
  trees: { ar: 'الأشجار والمقارنة والبحث', en: 'trees, compare and search', href: '/quran/branches' },
  tuhfa: { ar: 'تحفة الأطفال', en: 'Tuhfat al-Atfal', href: '/quran/tajwid/tuhfat-al-atfal' },
  listen: { ar: 'الاستماع إلى التلاوة في المصحف', en: 'listening to recitations in the mushaf reader', href: '/quran/read' },
  adhkar: { ar: 'الأذكار والدعاء في تطبيق الهاتف', en: 'adhkar and du’a in the phone app' },
  stories: { ar: 'قصص السيرة في تطبيق الهاتف', en: 'the sira stories in the phone app' },
  prayer: { ar: 'مواقيت الصلاة والقبلة', en: 'prayer times and the qibla', href: '/utilities' },
  battles: { ar: 'خرائط الغزوات والمعارك في تطبيق الهاتف', en: 'the battle maps in the phone app' },
  hijri: { ar: 'التاريخ الهجري وجزء اليوم', en: 'the Hijri date and today’s juz', href: '/utilities' },
  people: { ar: 'التراجم والأنساب والمعارك', en: 'biographies, lineages and battles', href: '/people' },
  mustalah: { ar: 'منظومة البيقوني ومصطلحات الحديث، في تطبيق الهاتف', en: 'al-Bayquniyya and the hadith terms, in the phone app' },
  forty: { ar: 'الأربعون النووية ورواياتها في كتب الحديث، في تطبيق الهاتف', en: 'al-Nawawi’s Forty and their records in the hadith books, in the phone app' },
  sahih: { ar: 'الصحيحان كاملين: الكتب والأبواب والأحاديث', en: 'the two Sahihs whole: their kitabs, babs and hadith', href: '/hadith' },
  voice: { ar: 'التسميع بالصوت في تطبيق الهاتف', en: 'voice recite mode in the phone app' },
  play: { ar: 'ألعاب الأطفال في تطبيق الهاتف', en: 'the children’s games in the phone app' },
  everywhere: { ar: 'كل الصفحات', en: 'every page' },
} satisfies Record<string, SourceUse>;

export const SOURCES: Source[] = [
  {
    id: 'adhkar-nawawi', group: 'books', files: ['shared/data/quiz/endings.json'],
    title: { ar: 'الأذكار', en: 'al-Adhkar' }, author: { ar: 'يحيى بن شرف النووي', en: 'al-Nawawi' },
    edition: 'تحقيق عبد القادر الأرنؤوط، دار الفكر، طبعة جديدة منقحة ١٤١٤هـ/١٩٩٤م، جزء واحد', link: shamela(1956),
    licence: {
      ar: 'توفي المؤلف سنة ٦٧٦هـ، فنصه في الملك العام. نختار كلامه وحده دون حواشي المحقق أو إضافاته، مع الجزء والصفحة ورقم الحديث ورابط الطبعة. أحكام العلماء منسوبة إليهم، ولا نضع حكمًا من عندنا.',
      en: "The author died in 1277, so his text is in the public domain. We select his words alone, without the modern editor's footnotes or additions, with volume, printed page, report number and an edition link. Scholarly judgments remain attributed; Namaq supplies no grades.",
    },
    uses: [USE.adhkar],
  },
  {
    id: 'adhkar-nawawi-mustu', group: 'books',
    title: { ar: 'الأذكار', en: 'al-Adhkar' }, author: { ar: 'يحيى بن شرف النووي', en: 'al-Nawawi' },
    edition: 'تحقيق محيي الدين مستو، دار ابن كثير، دمشق وبيروت، الطبعة الثانية ١٤١٠هـ/١٩٩٠م، جزء واحد', link: shamela(13566),
    licence: {
      ar: 'توفي المؤلف سنة ٦٧٦هـ، فنصه في الملك العام. هذه طبعة ثانية نقابل بها نصنا من طبعة الأرنؤوط كلمة كلمة، ونأخذ منها الصواب حيث يسقط حرف من نسختنا، مع الجزء والصفحة والرابط.',
      en: "The author died in 1277, so his text is in the public domain. This is a second edition we compare our al-Arna'ut text against word by word, and the named source for a correction where our copy drops a letter, with volume, printed page and link.",
    },
    uses: [USE.adhkar],
  },
  {
    id: 'nataij-afkar', group: 'books',
    title: { ar: 'نتائج الأفكار في تخريج أحاديث الأذكار', en: "Nata’ij al-Afkar fi Takhrij Ahadith al-Adhkar" }, author: { ar: 'ابن حجر العسقلاني', en: 'Ibn Hajar al-Asqalani' },
    edition: 'تحقيق حمدي عبد المجيد السلفي، دار ابن كثير، دمشق وبيروت، الطبعة الثانية ١٤٢٩هـ/٢٠٠٨م، ٥ أجزاء', link: shamela(30108),
    licence: {
      ar: 'توفي المؤلف سنة ٨٥٢هـ، فنصه في الملك العام. نقتبس حكمه مع سياقه وجزئه وصفحته ورابطه، دون الحواشي أو الإضافات الحديثة في النسخة الرقمية.',
      en: "The author died in 1449, so his text is in the public domain. We quote his judgment with its context, volume, printed page and link, without modern notes or additions in the digital witness.",
    },
    uses: [USE.adhkar],
  },
  {
    id: 'bayquniyya', group: 'books', files: ['shared/data/hadith/bayquniyya.json'],
    title: { ar: 'منظومة البيقوني', en: 'al-Manzuma al-Bayquniyya' }, author: { ar: 'عمر بن محمد بن فتوح البيقوني', en: 'Umar ibn Muhammad al-Bayquni' },
    edition: 'متون طالب العلم، المستوى الثالث، جمع وتحقيق عبد المحسن بن محمد القاسم، الطبعة الخامسة ١٤٤١هـ/٢٠١٩م؛ من نسخة turath.io، ٢٠٢٦-١٢-٠٤، قوبلت بالمطبوع', link: shamela(573),
    licence: {
      ar: 'المنظومة في الملك العام (كان ناظمها حيًّا قبل سنة ١٠٦٥هـ). ننقل حروف الأبيات وحدها، دون تشكيل المحقق ومقدمته وفروق النسخ.',
      en: 'The poem is in the public domain (its author was alive before 1655). We carry the letters of the verses alone, without the editor’s vowel marks, introduction or manuscript notes.',
    },
    uses: [USE.mustalah],
  },
  {
    id: 'arbain-nawawi', group: 'books', files: ['data/hadith/forty-map.json'],
    title: { ar: 'الأربعون النووية', en: 'al-Arba‘un al-Nawawiyya' }, author: { ar: 'يحيى بن شرف النووي', en: 'al-Nawawi' },
    edition: 'دار المنهاج، بيروت، الطبعة الأولى ١٤٣٠هـ، عناية قصي محمد نورس الحلاق وأنور بن أبي بكر الشيخي؛ من نسخة turath.io، ٢٠٢٦-١١-١٨', link: shamela(12836), licence: PUBLIC_DOMAIN, uses: [USE.forty],
  },
  {
    id: 'sahih-bukhari', group: 'books', files: ['data/hadith/bukhari-numbers.json', 'data/hadith/sahih-text-decisions.json', 'data/graph/decisions/virtueSahih.json', 'shared/data/quiz/endings.json', 'shared/data/quiz/held.json'],
    title: { ar: 'صحيح البخاري', en: 'Sahih al-Bukhari' }, author: { ar: 'محمد بن إسماعيل البخاري', en: 'al-Bukhari' },
    edition: 'الطبعة السلطانية، بولاق ١٣١١هـ، مصوّرة دار طوق النجاة ١٤٢٢هـ؛ من نسخة turath.io، ٢٠٢٦-١١-١٨', link: shamela(1681), licence: PUBLIC_DOMAIN, uses: [USE.forty, USE.sahih, USE.stories, USE.people, USE.rahman, USE.umar, USE.caliphs, USE.told, USE.drawn, USE.adhkar],
  },
  {
    id: 'sahih-muslim', group: 'books', files: ['data/hadith/muslim-numbers.json', 'data/hadith/sahih-text-decisions.json', 'data/graph/decisions/virtueSahih.json', 'shared/data/quiz/endings.json', 'shared/data/quiz/held.json'],
    title: { ar: 'صحيح مسلم', en: 'Sahih Muslim' }, author: { ar: 'مسلم بن الحجاج النيسابوري', en: 'Muslim' },
    edition: 'تحقيق محمد فؤاد عبد الباقي، مطبعة عيسى البابي الحلبي، القاهرة ١٣٧٤هـ؛ من نسخة turath.io، ٢٠٢٦-١١-١٨', link: shamela(1727), licence: PUBLIC_DOMAIN, uses: [USE.forty, USE.sahih, USE.stories, USE.people, USE.rahman, USE.caliphs, USE.drawn, USE.adhkar],
  },
  {
    id: 'kawkab-wahhaj', group: 'books', files: ['data/history/sources/kawkab-wahhaj/'],
    title: { ar: 'الكوكب الوهاج والروض البهاج في شرح صحيح مسلم بن الحجاج', en: 'al-Kawkab al-Wahhaj, a commentary on Sahih Muslim' },
    author: { ar: 'محمد الأمين بن عبد الله الهرري', en: 'Muhammad al-Amin al-Harari' },
    edition: 'دار المنهاج ودار طوق النجاة، الطبعة الأولى ١٤٣٠هـ؛ من نسخة turath.io، ٢٠٢٦-١١-٢١', link: shamela(18268),
    licence: {
      ar: 'توفي المؤلف سنة ١٤٤١هـ/٢٠١٩م. ننقل منه سطرًا قصيرًا منسوبًا إليه يسمّي المتكلم في قصة أو يشرح كلمة في مشهد، مع الجزء والصفحة والرابط، ولا ننشر الكتاب.',
      en: 'The author died in 2019. We quote a short, attributed line that names who speaks in a story or explains a word in a scene, with volume, page and link, and publish nothing more of the book.',
    },
    uses: [USE.stories, USE.drawn],
  },
  {
    id: 'fath-al-bari', group: 'books', files: ['data/history/sources/fath-al-bari/'],
    title: { ar: 'فتح الباري بشرح صحيح البخاري', en: 'Fath al-Bari, a commentary on Sahih al-Bukhari' },
    author: { ar: 'أحمد بن علي بن حجر العسقلاني', en: 'Ibn Hajar al-Asqalani' },
    edition: 'ترقيم محمد فؤاد عبد الباقي، إخراج محب الدين الخطيب، المكتبة السلفية، مصر ١٣٨٠–١٣٩٠هـ، وصوّرتها دور منها دار المعرفة ببيروت، بصفحاتها؛ من نسخة turath.io، ٢٠٢٦-١١-٢٢', link: shamela(1673),
    licence: PUBLIC_DOMAIN, uses: [USE.stories, USE.drawn],
  },
  {
    id: 'sunan-tirmidhi', group: 'books', files: ['shared/scenes/umar.ts'],
    title: { ar: 'سنن الترمذي', en: 'Sunan al-Tirmidhi' }, author: { ar: 'محمد بن عيسى الترمذي', en: 'al-Tirmidhi' },
    edition: 'تحقيق أحمد محمد شاكر ومحمد فؤاد عبد الباقي وإبراهيم عطوة عوض، مصطفى البابي الحلبي، مصر، الطبعة الثانية ١٣٩٥هـ؛ من نسخة turath.io، ٢٠٢٦-١١-١٩', link: shamela(1435), licence: PUBLIC_DOMAIN, uses: [USE.forty, USE.people, USE.umar, USE.drawn],
  },
  {
    id: 'sunan-nasai', group: 'books',
    title: { ar: 'سنن النسائي', en: 'Sunan al-Nasa’i' }, author: { ar: 'أحمد بن شعيب النسائي', en: 'al-Nasa’i' },
    edition: 'المطبعة المصرية، المكتبة التجارية الكبرى، القاهرة، الطبعة الأولى ١٣٤٨هـ، بترقيم عبد الفتاح أبي غدة؛ من نسخة turath.io، ٢٠٢٦-١١-١٩', link: shamela(829), licence: PUBLIC_DOMAIN, uses: [USE.forty],
  },
  {
    id: 'sunan-abi-dawud', group: 'books',
    title: { ar: 'سنن أبي داود', en: 'Sunan Abi Dawud' }, author: { ar: 'سليمان بن الأشعث السجستاني', en: 'Abu Dawud' },
    edition: 'تحقيق محمد محيي الدين عبد الحميد، المكتبة العصرية، صيدا وبيروت؛ من نسخة turath.io، ٢٠٢٦-١١-١٩', link: shamela(1726), licence: PUBLIC_DOMAIN, uses: [USE.forty],
  },
  {
    id: 'sunan-ibn-majah', group: 'books',
    title: { ar: 'سنن ابن ماجه', en: 'Sunan Ibn Majah' }, author: { ar: 'محمد بن يزيد ابن ماجه القزويني', en: 'Ibn Majah' },
    edition: 'تحقيق محمد فؤاد عبد الباقي، دار إحياء الكتب العربية، فيصل عيسى البابي الحلبي؛ من نسخة turath.io، ٢٠٢٦-١١-١٩', link: shamela(1198), licence: PUBLIC_DOMAIN, uses: [USE.forty],
  },
  {
    id: 'musnad-ahmad', group: 'books',
    title: { ar: 'مسند أحمد', en: 'Musnad Ahmad' }, author: { ar: 'أحمد بن حنبل', en: 'Ahmad ibn Hanbal' },
    edition: 'تحقيق شعيب الأرنؤوط وآخرين، مؤسسة الرسالة، الطبعة الأولى ١٤٢١هـ؛ من نسخة turath.io، ٢٠٢٦-١١-١٩', link: shamela(25794), licence: PUBLIC_DOMAIN, uses: [USE.forty],
  },
  {
    id: 'musnad-darimi', group: 'books',
    title: { ar: 'مسند الدارمي', en: 'Musnad al-Darimi' }, author: { ar: 'عبد الله بن عبد الرحمن الدارمي', en: 'al-Darimi' },
    edition: 'تحقيق حسين سليم أسد الداراني، دار المغني، الطبعة الأولى ١٤١٢هـ؛ من نسخة turath.io، ٢٠٢٦-١١-١٩', link: shamela(21795), licence: PUBLIC_DOMAIN, uses: [USE.forty],
  },
  {
    id: 'muwatta', group: 'books',
    title: { ar: 'موطأ مالك', en: 'al-Muwatta’' }, author: { ar: 'مالك بن أنس', en: 'Malik ibn Anas' },
    edition: 'رواية يحيى الليثي، تحقيق محمد فؤاد عبد الباقي، دار إحياء التراث العربي، بيروت ١٤٠٦هـ؛ من نسخة turath.io، ٢٠٢٦-١١-١٩', link: shamela(1699), licence: PUBLIC_DOMAIN, uses: [USE.forty],
  },
  {
    id: 'sunan-daraqutni', group: 'books',
    title: { ar: 'سنن الدارقطني', en: 'Sunan al-Daraqutni' }, author: { ar: 'علي بن عمر الدارقطني', en: 'al-Daraqutni' },
    edition: 'تحقيق شعيب الأرنؤوط وآخرين، مؤسسة الرسالة، بيروت، الطبعة الأولى ١٤٢٤هـ؛ من نسخة turath.io، ٢٠٢٦-١١-١٩', link: shamela(9771), licence: PUBLIC_DOMAIN, uses: [USE.forty],
  },
  {
    id: 'sunan-bayhaqi', group: 'books',
    title: { ar: 'السنن الكبرى', en: 'al-Sunan al-Kubra' }, author: { ar: 'أحمد بن الحسين البيهقي', en: 'al-Bayhaqi' },
    edition: 'تحقيق محمد عبد القادر عطا، دار الكتب العلمية، بيروت، الطبعة الثالثة ١٤٢٤هـ؛ من نسخة turath.io، ٢٠٢٦-١١-١٩', link: shamela(7861), licence: PUBLIC_DOMAIN, uses: [USE.forty],
  },
  {
    id: 'muntakhab-abd', group: 'books',
    title: { ar: 'المنتخب من مسند عبد بن حميد', en: 'al-Muntakhab min Musnad ‘Abd ibn Humayd' }, author: { ar: 'عبد بن حميد', en: '‘Abd ibn Humayd' },
    edition: 'تحقيق صبحي البدري السامرائي ومحمود محمد خليل الصعيدي، مكتبة السنة، القاهرة، الطبعة الأولى ١٤٠٨هـ؛ من نسخة turath.io، ٢٠٢٦-١١-١٩', link: shamela(13170), licence: PUBLIC_DOMAIN, uses: [USE.forty],
  },
  {
    id: 'jami-ulum-hikam', group: 'books', files: ['scripts/hadith/buildForty.ts'],
    title: { ar: 'جامع العلوم والحكم', en: 'Jami‘ al-‘Ulum wa al-Hikam' }, author: { ar: 'ابن رجب الحنبلي', en: 'Ibn Rajab' },
    edition: 'تحقيق شعيب الأرنؤوط وإبراهيم باجس، مؤسسة الرسالة، بيروت، الطبعة السابعة ١٤١٧هـ؛ من نسخة turath.io، ٢٠٢٦-١١-١٩', link: shamela(4268), licence: PUBLIC_DOMAIN, uses: [USE.forty],
  },
  {
    id: 'siyar', group: 'books', files: ['data/books/siyar.json', 'data/graph/decisions/virtueNotPraise.json', 'data/graph/decisions/nameVowels.json', 'shared/data/tarajim/otherYears.json', 'data/entities/battleOrder.json', 'shared/data/battles/order.json'],
    title: { ar: 'سير أعلام النبلاء', en: 'Siyar A‘lam al-Nubala’' }, author: { ar: 'شمس الدين الذهبي', en: 'al-Dhahabi' },
    edition: 'مؤسسة الرسالة، الطبعة الثالثة، ١٤٠٥هـ/١٩٨٥م', link: shamela(10906), licence: PUBLIC_DOMAIN,
    uses: [USE.people, USE.stories, USE.battles, { ar: 'الأحاديث', en: 'hadith', href: '/hadith' }, USE.umar, USE.caliphs], shelf: 'siyar-alam-al-nubala-risalah',
  },
  {
    id: 'biladi-maalim', group: 'books', files: ['data/entities/places/'],
    title: { ar: 'معجم المعالم الجغرافية في السيرة النبوية', en: 'Mu‘jam al-Ma‘alim al-Jughrafiyya fi al-Sira al-Nabawiyya' },
    author: { ar: 'عاتق بن غيث البلادي', en: '‘Atiq ibn Ghayth al-Biladi' },
    edition: 'دار مكة للنشر والتوزيع، مكة المكرمة، الطبعة الأولى ١٤٠٢هـ/١٩٨٢م؛ من نسخة turath.io، ٢٠٢٦-١١-٢٣', link: shamela(9777),
    licence: {
      ar: 'توفي المؤلف سنة ١٤٣١هـ/٢٠١٠م. ننقل منه جملة قصيرة منسوبة إليه تعيّن موضع الغزوة اليوم، مع الصفحة والرابط، ولا ننشر الكتاب.',
      en: 'The author died in 2010. We quote a short, attributed sentence that says where a battle’s place is today, with page and link, and publish nothing more of the book.',
    },
    uses: [USE.battles],
  },
  {
    id: 'yaqut-buldan', group: 'books', files: ['data/entities/places/', 'data/works/mujam-al-buldan/', 'data/history/sources/mujam-al-buldan-sadir/'],
    title: { ar: 'معجم البلدان', en: 'Mu‘jam al-Buldan' }, author: { ar: 'ياقوت الحموي', en: 'Yaqut al-Hamawi' },
    edition: 'دار صادر، بيروت، الطبعة الثانية ١٩٩٥م، ٧ أجزاء؛ من نسخة turath.io، ٢٠٢٦-١١-٢٣', link: shamela(23735), licence: PUBLIC_DOMAIN, uses: [USE.battles],
  },
  {
    id: 'futuh-misr', group: 'books', files: ['data/entities/lands.json'],
    title: { ar: 'فتوح مصر والمغرب', en: 'Futuh Misr wa-l-Maghrib' }, author: { ar: 'ابن عبد الحكم', en: 'Ibn ‘Abd al-Hakam' },
    edition: 'مكتبة الثقافة الدينية، ١٤١٥هـ؛ من نسخة turath.io، ٢٠٢٦-١٢-٢٥', link: shamela(11404), licence: PUBLIC_DOMAIN, uses: [USE.battles],
  },
  {
    id: 'ibn-asakir-dimashq', group: 'books', files: ['data/entities/places/'],
    title: { ar: 'تاريخ مدينة دمشق', en: 'Tarikh Madinat Dimashq' }, author: { ar: 'ابن عساكر', en: 'Ibn ‘Asakir' },
    edition: 'تحقيق محب الدين العمروي، دار الفكر، بيروت، ١٤١٥هـ/١٩٩٥م، ٨٠ جزءًا؛ من نسخة turath.io، ٢٠٢٦-١٢-٢٤', link: shamela(71), licence: PUBLIC_DOMAIN, uses: [USE.people],
  },
  {
    id: 'shurrab-maalim', group: 'books', files: ['data/entities/places/'],
    title: { ar: 'المعالم الأثيرة في السنة والسيرة', en: 'al-Ma‘alim al-Athira fi al-Sunna wa-l-Sira' }, author: { ar: 'محمد محمد حسن شرّاب', en: 'Muhammad Hasan Shurrab' },
    edition: 'دار القلم والدار الشامية، دمشق وبيروت، الطبعة الأولى ١٤١١هـ؛ من نسخة turath.io، ٢٠٢٦-١١-٢٣', link: shamela(23677),
    licence: {
      ar: 'كتاب حديث. ننقل منه جملة قصيرة منسوبة إليه تعيّن موضعًا، مع الصفحة والرابط، ولا ننشر الكتاب.',
      en: 'A modern book. We quote a short, attributed sentence that places a site, with page and link, and publish nothing more of it.',
    },
    uses: [USE.battles],
  },
  {
    id: 'lughat-al-arab', group: 'books', files: ['data/entities/places/'],
    title: { ar: 'مجلة لغة العرب', en: 'Lughat al-‘Arab (journal)' }, author: { ar: 'أنستاس ماري الكرملي', en: 'Anastase-Marie al-Karmali' },
    edition: 'بغداد، مطبعة الآداب، ٩ أجزاء؛ من نسخة turath.io، ٢٠٢٦-١١-٢٣', link: shamela(36540),
    licence: {
      ar: 'توفي صاحبها سنة ١٣٦٦هـ/١٩٤٧م. ننقل منها جملة قصيرة منسوبة إليها مع الجزء والصفحة والرابط.',
      en: 'Its editor died in 1947. We quote a short, attributed sentence with volume, page and link.',
    },
    uses: [USE.battles],
  },
  {
    id: 'zad-al-maad', group: 'books',
    title: { ar: 'زاد المعاد في هدي خير العباد', en: 'Zad al-Ma‘ad fi Hady Khayr al-‘Ibad' }, author: { ar: 'ابن قيم الجوزية', en: 'Ibn Qayyim al-Jawziyya' },
    edition: 'تحقيق شعيب الأرنؤوط وعبد القادر الأرنؤوط، مؤسسة الرسالة، الإصدار الثاني، الطبعة الأولى ١٤١٧هـ/١٩٩٦م', link: shamela(21713), licence: PUBLIC_DOMAIN,
    uses: [USE.people],
  },
  {
    id: 'tabaqat-ibn-sad', group: 'books',
    title: { ar: 'الطبقات الكبرى', en: 'al-Tabaqat al-Kubra' }, author: { ar: 'ابن سعد', en: 'Ibn Sa‘d' },
    edition: 'تحقيق علي محمد عمر، مكتبة الخانجي، القاهرة، الطبعة الأولى ١٤٢١هـ/٢٠٠١م', link: shamela(146), licence: PUBLIC_DOMAIN,
    uses: [USE.people, USE.umar],
  },
  {
    id: 'kamali-muwatta-24', group: 'books',
    title: { ar: 'مجالس الموطأ ٢٤ - الفاروق عمر', en: 'Majalis al-Muwatta 24: al-Faruq ‘Umar' }, author: { ar: 'الشيخ سعيد الكملي', en: 'Shaykh Sa‘id al-Kamali' },
    link: { url: 'https://youtu.be/T6FnbFJA7uE', label: 'يوتيوب' },
    licence: { ar: 'درس مسجّل منشور على يوتيوب. نص مشهد عمر من كلام الشيخ فيه، ونذكره باسمه مع الرابط.', en: 'A recorded lesson published on YouTube. The Umar scene’s text comes from the shaykh’s words in it, credited by name with the link.' },
    uses: [USE.umar],
  },
  {
    id: 'nazm-al-durar', group: 'books',
    title: { ar: 'نظم الدرر في تناسب الآيات والسور', en: 'Nazm al-Durar' }, author: { ar: 'برهان الدين البقاعي', en: 'al-Biqa‘i' },
    edition: 'دار الكتاب الإسلامي، القاهرة (طبعة حيدر آباد)، ٢٢ جزءًا', link: shamela(9098), licence: PUBLIC_DOMAIN, uses: [USE.order, USE.topics],
  },
  {
    id: 'masaid-al-nazar', group: 'books',
    title: { ar: 'مصاعد النظر للإشراف على مقاصد السور', en: 'Masa‘id al-Nazar' }, author: { ar: 'برهان الدين البقاعي', en: 'al-Biqa‘i' },
    link: shamela(1404), licence: PUBLIC_DOMAIN, uses: [USE.order, USE.topics],
  },
  {
    id: 'tanasuq-al-durar', group: 'books', files: ['shared/data/quran/tanasubTrees.json'],
    title: { ar: 'تناسق الدرر في تناسب السور', en: 'Tanasuq al-Durar' }, author: { ar: 'جلال الدين السيوطي', en: 'al-Suyuti' },
    edition: 'دار الفضيلة، ٢٠٠٢م', link: shamela(9992), licence: PUBLIC_DOMAIN, uses: [USE.order],
  },
  {
    id: 'burhan-tanasub', group: 'books',
    title: { ar: 'البرهان في تناسب سور القرآن', en: 'al-Burhan fi Tanasub Suwar al-Quran' }, author: { ar: 'ابن الزبير الغرناطي', en: 'Ibn al-Zubayr al-Gharnati' },
    link: shamela(1388), licence: PUBLIC_DOMAIN, uses: [USE.order],
  },
  {
    id: 'itqan', group: 'books', files: ['shared/data/quran/itqanBalagha.js', 'shared/data/quran/itqanBalagha.d.ts', 'data/books/itqan.json', 'data/works/al-itqan/', 'data/history/sources/al-itqan-abu-al-fadl/'],
    title: { ar: 'الإتقان في علوم القرآن', en: 'al-Itqan fi ‘Ulum al-Quran' }, author: { ar: 'جلال الدين السيوطي', en: 'al-Suyuti' },
    edition: 'تحقيق محمد أبو الفضل إبراهيم، الهيئة المصرية العامة للكتاب، ١٣٩٤هـ/١٩٧٤م، ٤ أجزاء', link: shamela(11728), licence: PUBLIC_DOMAIN, uses: [USE.openings, USE.iltifat, USE.oaths, USE.balagha, USE.balaghaQuiz, USE.balaghaTerms, USE.drawn, USE.orderViews],
  },
  {
    id: 'ibn-muflih-furu', group: 'books',
    title: { ar: 'الفروع', en: 'al-Furu‘' }, author: { ar: 'ابن مفلح (ت ٧٦٣هـ)', en: 'Ibn Muflih' },
    edition: 'تحقيق عبد الله بن عبد المحسن التركي، مؤسسة الرسالة ودار المؤيد، الطبعة الأولى ١٤٢٤هـ/٢٠٠٣م', link: shamela(12052), licence: PUBLIC_DOMAIN, uses: [USE.orderViews],
  },
  {
    id: 'mabahith-mawdui', group: 'books',
    title: { ar: 'مباحث في التفسير الموضوعي', en: 'Mabahith fi al-Tafsir al-Mawdu‘i' }, author: { ar: 'مصطفى مسلم', en: 'Mustafa Muslim' },
    edition: 'دار القلم، الطبعة الرابعة ١٤٢٦هـ/٢٠٠٥م', link: shamela(7314),
    licence: {
      ar: 'كتاب حديث. ننقل منه جملة واحدة منسوبة إلى قائلها، مع الموضع والرابط، ولا ننشر غيرها.',
      en: 'A modern book. We quote one attributed sentence, with its place and link, and publish nothing more of it.',
    },
    uses: [USE.orderViews],
  },
  {
    id: 'rumi-dirasat', group: 'books',
    title: { ar: 'دراسات في علوم القرآن الكريم', en: 'Dirasat fi ‘Ulum al-Quran' }, author: { ar: 'فهد الرومي', en: 'Fahd al-Rumi' },
    edition: 'الطبعة الثانية عشرة ١٤٢٤هـ/٢٠٠٣م', link: shamela(12011),
    licence: {
      ar: 'كتاب حديث. ننقل منه جملة واحدة منسوبة إلى قائلها، مع الموضع والرابط، ولا ننشر غيرها.',
      en: 'A modern book. We quote one attributed sentence, with its place and link, and publish nothing more of it.',
    },
    uses: [USE.orderViews],
  },
  {
    id: 'dar-al-ifta-555', group: 'books',
    title: { ar: 'الفتوى ٥٥٥، الفرق بين ترتيب النزول وترتيب المصحف', en: 'Fatwa 555, on the order of the mushaf' }, author: { ar: 'دار الإفتاء المصرية، نصر فريد واصل، ٢٠ فبراير ١٩٩٩', en: 'Egypt’s Dar al-Ifta, Nasr Farid Wasil, 20 February 1999' },
    link: { url: 'https://www.dar-alifta.org/ar/Fatwa/Details/11467/', label: 'دار الإفتاء المصرية' },
    licence: {
      ar: 'موقع رسمي. ننقل منه جملة واحدة منسوبة إلى قائلها، مع الموضع والرابط، ولا ننشر غيرها.',
      en: 'An official website. We quote one attributed sentence, with its place and link, and publish nothing more of it.',
    },
    uses: [USE.orderViews],
  },
  {
    id: 'ibn-baz-30660', group: 'books',
    title: { ar: 'فتاوى الدروس، أسماء سور القرآن وترتيبها', en: 'Lesson fatwas, on the names and order of the surahs' }, author: { ar: 'عبد العزيز بن باز', en: 'Ibn Baz' },
    link: { url: 'https://binbaz.org.sa/fatwas/30660', label: 'الموقع الرسمي للشيخ ابن باز' },
    licence: {
      ar: 'موقع رسمي. ننقل منه جملة واحدة منسوبة إلى قائلها، مع الموضع والرابط، ولا ننشر غيرها.',
      en: 'An official website. We quote one attributed sentence, with its place and link, and publish nothing more of it.',
    },
    uses: [USE.orderViews],
  },
  {
    id: 'talkhis-miftah', group: 'books',
    title: { ar: 'تلخيص المفتاح، في عروس الأفراح', en: 'Talkhis al-Miftah, in ‘Arus al-Afrah' }, author: { ar: 'جلال الدين القزويني (ت ٧٣٩هـ)، بشرح بهاء الدين السبكي (ت ٧٧٣هـ)', en: 'al-Qazwini, with al-Subki’s commentary' },
    edition: 'تحقيق عبد الحميد هنداوي، المكتبة العصرية، بيروت، الطبعة الأولى ١٤٢٣هـ/٢٠٠٣م، جزءان', link: shamela(11151), licence: PUBLIC_DOMAIN, uses: [USE.balaghaTerms],
  },
  {
    id: 'tibyan-ayman', group: 'books',
    title: { ar: 'التبيان في أيمان القرآن', en: 'al-Tibyan fi Ayman al-Quran' }, author: { ar: 'ابن قيم الجوزية', en: 'Ibn al-Qayyim' },
    edition: 'تحقيق عبد الله بن سالم البطاطي، دار عطاءات العلم ودار ابن حزم، الطبعة الرابعة ١٤٤٠هـ/٢٠١٩م', link: { url: 'https://quranpedia.app/books/b18337/index.html', label: 'الموسوعة القرآنية' }, licence: PUBLIC_DOMAIN, uses: [USE.oaths],
  },
  {
    id: 'tafsir-ibn-kathir', group: 'books',
    title: { ar: 'تفسير القرآن العظيم', en: 'Tafsir al-Quran al-‘Azim' }, author: { ar: 'ابن كثير', en: 'Ibn Kathir' },
    edition: 'تحقيق سامي بن محمد سلامة، دار طيبة، الطبعة الثانية ١٤٢٠هـ/١٩٩٩م، ٨ أجزاء', link: shamela(8473), licence: PUBLIC_DOMAIN, uses: [USE.oaths, USE.darkSea, USE.drawn],
  },
  {
    id: 'irab-nahhas', group: 'books',
    title: { ar: 'إعراب القرآن', en: 'I‘rab al-Quran' }, author: { ar: 'أبو جعفر النحاس', en: 'al-Nahhas' },
    edition: 'دار الكتب العلمية، بيروت، الطبعة الأولى ١٤٢١هـ', link: { url: 'https://quranpedia.net/book/318', label: 'الموسوعة القرآنية' }, licence: PUBLIC_DOMAIN, uses: [USE.oaths],
  },
  {
    id: 'burhan-zarkashi', group: 'books',
    title: { ar: 'البرهان في علوم القرآن', en: 'al-Burhan fi ‘Ulum al-Quran' }, author: { ar: 'بدر الدين الزركشي', en: 'al-Zarkashi' },
    edition: 'تحقيق محمد أبو الفضل إبراهيم، دار إحياء الكتب العربية، ١٣٧٦هـ', link: shamela(11436), licence: PUBLIC_DOMAIN, uses: [USE.branches, USE.iltifat, USE.openings],
  },
  {
    id: 'asrar-al-tikrar', group: 'books', files: ['shared/data/quran/mutashabihKirmani.js', 'shared/data/quran/mutashabihKirmani.d.ts', 'shared/data/quran/mutashabihAnswers.js', 'shared/data/quran/mutashabihAnswers.d.ts', 'shared/data/quran/mutashabihQuotes.js', 'shared/data/quran/mutashabihQuotes.d.ts', 'shared/data/quiz/reviewed/'],
    title: { ar: 'أسرار التكرار في القرآن', en: 'Asrar al-Tikrar fi al-Quran' }, author: { ar: 'تاج القراء الكرماني', en: 'al-Kirmani' },
    edition: 'تحقيق عبد القادر أحمد عطا، دار الفضيلة', link: shamela(3580),
    licence: {
      ar: 'توفي المؤلف قبل قرون، فنصه في الملك العام. نعرض كلامه وحده كاملًا في قارئ الكتب، دون حواشي المحقق وزياداته (أرقام المسائل والآيات، والإحالات، وما بين المعقوفين)، مع رقم الصفحة. لا يأتي مع التطبيق، بل ينزّله من يختاره إلى هاتفه.',
      en: 'The author died centuries ago, so his text is in the public domain. The book reader shows his words alone and whole, without the editor’s footnotes and additions (numbers of entries and ayat, references, and what he put in square brackets), with the page number. It does not ship with the app; whoever wants it downloads it to their phone.',
    },
    uses: [USE.branches, USE.books],
  },
  {
    id: 'durrat-al-tanzil', group: 'books', files: ['shared/data/quran/mutashabihIskafi.js', 'shared/data/quran/mutashabihIskafi.d.ts', 'shared/data/quran/mutashabihAnswers.js', 'shared/data/quran/mutashabihAnswers.d.ts', 'shared/data/quran/mutashabihQuotes.js', 'shared/data/quran/mutashabihQuotes.d.ts', 'shared/data/quiz/reviewed/'],
    title: { ar: 'درة التنزيل وغرة التأويل', en: 'Durrat al-Tanzil' }, author: { ar: 'الخطيب الإسكافي', en: 'al-Khatib al-Iskafi' },
    edition: 'تحقيق محمد مصطفى آيدين، جامعة أم القرى، ١٤٢٢هـ', link: shamela(1340),
    licence: {
      ar: 'توفي المؤلف قبل قرون، فنصه في الملك العام. نعرض كلامه وحده كاملًا في قارئ الكتب، دون حواشي المحقق وزياداته (أرقام المسائل والآيات، والإحالات، وما بين المعقوفين)، ودون دراسته في أول المجلد الأول، مع رقم الصفحة. لا يأتي مع التطبيق، بل ينزّله من يختاره إلى هاتفه.',
      en: 'The author died centuries ago, so his text is in the public domain. The book reader shows his words alone and whole, without the editor’s footnotes and additions (numbers of entries and ayat, references, and what he put in square brackets) and without his study that opens volume 1, with the page number. It does not ship with the app; whoever wants it downloads it to their phone.',
    },
    uses: [USE.branches, USE.books],
  },
  {
    id: 'milak-al-tawil', group: 'books', files: ['shared/data/quran/mutashabihZubayr.js', 'shared/data/quran/mutashabihZubayr.d.ts', 'shared/data/quran/mutashabihAnswers.js', 'shared/data/quran/mutashabihAnswers.d.ts', 'shared/data/quran/mutashabihQuotes.js', 'shared/data/quran/mutashabihQuotes.d.ts', 'shared/data/quiz/reviewed/'],
    title: { ar: 'ملاك التأويل القاطع بذوي الإلحاد والتعطيل', en: 'Milak al-Ta’wil' }, author: { ar: 'ابن الزبير الغرناطي', en: 'Ibn al-Zubayr al-Gharnati' },
    edition: 'وضع حواشيه عبد الغني محمد علي الفاسي، دار الكتب العلمية، بيروت', link: shamela(1419),
    licence: {
      ar: 'توفي المؤلف قبل قرون، فنصه في الملك العام. نعرض كلامه وحده كاملًا في قارئ الكتب، دون حواشي المحقق وزياداته (أرقام المسائل والآيات، والإحالات، وما بين المعقوفين)، مع رقم الصفحة. لا يأتي مع التطبيق، بل ينزّله من يختاره إلى هاتفه.',
      en: 'The author died centuries ago, so his text is in the public domain. The book reader shows his words alone and whole, without the editor’s footnotes and additions (numbers of entries and ayat, references, and what he put in square brackets), with the page number. It does not ship with the app; whoever wants it downloads it to their phone.',
    },
    uses: [USE.branches, USE.books],
  },
  {
    id: 'al-bidaya', group: 'books', files: ['data/quran/prophetStories/', 'shared/data/quran/prophetStories.js', 'shared/data/quran/prophetStories.d.ts'],
    title: { ar: 'البداية والنهاية', en: 'al-Bidaya wa al-Nihaya' }, author: { ar: 'ابن كثير', en: 'Ibn Kathir' },
    edition: 'تحقيق عبد الله بن عبد المحسن التركي، دار هجر، الطبعة الأولى ١٤١٧هـ؛ من نسخة turath.io، ٢٠٢٦-١٢-٢٤، مقابلة على صور المطبوع', link: shamela(4445), licence: PUBLIC_DOMAIN, uses: [USE.told],
  },
  {
    id: 'qisas-al-anbiya', group: 'books',
    title: { ar: 'قصص الأنبياء', en: 'Qisas al-Anbiya’' }, author: { ar: 'ابن كثير', en: 'Ibn Kathir' },
    edition: 'من البداية والنهاية، تحقيق مصطفى عبد الواحد', link: shamela(932), licence: PUBLIC_DOMAIN, uses: [USE.prophets],
  },
  {
    id: 'tahrir', group: 'books',
    title: { ar: 'التحرير والتنوير', en: 'al-Tahrir wa al-Tanwir' }, author: { ar: 'محمد الطاهر ابن عاشور', en: 'Ibn ‘Ashur' },
    link: shamela(9776),
    licence: { ar: 'توفي المؤلف سنة ١٣٩٣هـ/١٩٧٣م. نذكر قوله في مثال واحد مع الإحالة، ولا ننقل نصه.', en: 'The author died in 1973. We cite his view on one example with a link and copy none of his text.' },
    uses: [USE.iltifat],
  },
  {
    id: 'tafsir-tabari', group: 'books',
    title: { ar: 'جامع البيان عن تأويل آي القرآن', en: 'Jami‘ al-Bayan' }, author: { ar: 'ابن جرير الطبري', en: 'al-Tabari' },
    edition: 'تحقيق عبد الله بن عبد المحسن التركي، دار هجر، الطبعة الأولى ١٤٢٢هـ/٢٠٠١م، ٢٦ جزءًا', link: shamela(7798), licence: PUBLIC_DOMAIN, uses: [USE.darkSea, USE.drawn],
  },
  {
    id: 'tafsir-qurtubi', group: 'books',
    title: { ar: 'الجامع لأحكام القرآن', en: 'al-Jami‘ li-Ahkam al-Quran' }, author: { ar: 'القرطبي', en: 'al-Qurtubi' },
    edition: 'تحقيق أحمد البردوني وإبراهيم أطفيش، دار الكتب المصرية، القاهرة، الطبعة الثانية ١٣٨٤هـ/١٩٦٤م، ٢٠ جزءًا', link: shamela(20855), licence: PUBLIC_DOMAIN, uses: [USE.drawn],
  },
  {
    id: 'amthal-ibn-qayyim', group: 'books',
    title: { ar: 'الأمثال في القرآن (من إعلام الموقعين)', en: 'al-Amthal fi al-Quran (from I‘lam al-Muwaqqi‘in)' }, author: { ar: 'ابن قيم الجوزية', en: 'Ibn al-Qayyim' },
    edition: 'تحقيق أبي حذيفة إبراهيم بن محمد، مكتبة الصحابة، طنطا، الطبعة الأولى ١٤٠٦هـ/١٩٨٦م', link: shamela(928), licence: PUBLIC_DOMAIN, uses: [USE.darkSea],
  },
  {
    id: 'badai-ibn-qayyim', group: 'books',
    title: { ar: 'بدائع الفوائد', en: 'Bada’i‘ al-Fawa’id' }, author: { ar: 'ابن قيم الجوزية', en: 'Ibn al-Qayyim' },
    edition: 'تحقيق علي بن محمد العمران، دار عطاءات العلم ودار ابن حزم، الطبعة الخامسة ١٤٤٠هـ/٢٠١٩م', link: shamela(145410), licence: PUBLIC_DOMAIN, uses: [USE.drawn],
  },
  {
    id: 'tafsir-ksu', group: 'books',
    title: { ar: 'تفاسير الطبري والبغوي والقرطبي', en: 'The tafsirs of al-Tabari, al-Baghawi and al-Qurtubi' },
    link: { url: 'https://quran.ksu.edu.sa', label: 'مصحف جامعة الملك سعود' }, licence: PUBLIC_DOMAIN, uses: [USE.openings, USE.iltifat],
  },
  {
    id: 'tafsir-sadi', group: 'books', files: ['scripts/quran/buildTafsirSadi.ts'],
    title: { ar: 'تيسير الكريم الرحمن في تفسير كلام المنان', en: 'Taysir al-Karim al-Rahman' }, author: { ar: 'عبد الرحمن بن ناصر السعدي', en: 'al-Sa‘di' },
    edition: 'مؤسسة الرسالة، الطبعة الأولى ١٤٢٠هـ/٢٠٠٠م، تحقيق عبد الرحمن بن معلا اللويحق', link: { url: 'https://quranpedia.net/book/3', label: 'الموسوعة القرآنية' },
    licence: {
      ar: 'توفي المؤلف سنة ١٣٧٦هـ/١٩٥٦م، فنصه في الملك العام. نعرض نصه وحده دون حواشي المحقق، من ملف الموسوعة القرآنية، مع رقم الصفحة ورابطها. وما انقطع في الملف (سبعة مواضع، منها آل عمران ٩٦-٩٧ ويوسف ١١٠-١١١) أكملناه من نسخة المكتبة الشاملة للطبعة نفسها.',
      en: 'The author died in 1956, so his text is in the public domain. We show his text alone, without the editor’s footnotes, from Quranpedia’s dump, with the page number and a link. Where the dump breaks off (seven passages, among them Al ‘Imran 96–97 and Yusuf 110–111), the rest comes from Shamela’s copy of the same edition.',
    },
    uses: [USE.tafsir, USE.books, USE.oaths, USE.tafsirQuiz, USE.darkSea, USE.rahman, USE.drawn],
  },
  {
    id: 'tibyan-ukbari', group: 'books', files: ['shared/data/quran/irabUkbari.js', 'shared/data/quran/irabUkbari.d.ts'],
    title: { ar: 'التبيان في إعراب القرآن', en: 'al-Tibyan fi I‘rab al-Quran' }, author: { ar: 'أبو البقاء العكبري', en: 'Abu al-Baqa’ al-‘Ukbari' },
    edition: 'عيسى البابي الحلبي وشركاه', link: { url: 'https://quranpedia.net/book/309', label: 'الموسوعة القرآنية' },
    licence: {
      ar: 'توفي المؤلف سنة ٦١٦هـ، فنصه في الملك العام. نقطع كلامه على الكلمات التي يعربها، من ملف الموسوعة القرآنية، مع رقم الصفحة ورابطها. لا يأتي مع التطبيق، بل ينزّله من يختاره إلى هاتفه.',
      en: 'The author died in 1219, so his text is in the public domain. We cut it at the words he parses, from Quranpedia’s dump, with the page number and a link. It does not ship with the app; whoever wants it downloads it to their phone.',
    },
    uses: [USE.irab, USE.books],
  },
  {
    id: 'kashshaf', group: 'books', files: ['shared/data/quran/kashshaf.js', 'shared/data/quran/kashshaf.d.ts'],
    title: { ar: 'الكشاف عن حقائق التنزيل وعيون الأقاويل في وجوه التأويل', en: 'al-Kashshaf' }, author: { ar: 'جار الله الزمخشري', en: 'al-Zamakhshari' },
    edition: 'دار الكتاب العربي، بيروت، الطبعة الثالثة ١٤٠٧هـ', link: { url: 'https://quranpedia.net/book/346', label: 'الموسوعة القرآنية' },
    licence: {
      ar: 'توفي المؤلف سنة ٥٣٨هـ، فنصه في الملك العام. نعرض كلامه كاملًا على كل آية دون حواشي الكتب المطبوعة معه، من ملف الموسوعة القرآنية، مع رقم الصفحة ورابطها. تضاء الجملة التي يسمّي فيها فنًّا من فنون البلاغة بقاعدة ثابتة. وفي الكتاب تأويلات معتزلية لبعض الصفات. لا يأتي مع التطبيق، بل ينزّله من يختاره إلى هاتفه.',
      en: 'The author died in 1144, so his text is in the public domain. We show his whole passage on each ayah, without the works printed in its margins, from Quranpedia’s dump, with the page number and a link. A fixed rule lights the sentences where he names a rhetorical device. The book carries Mu‘tazili readings of some divine attributes. It does not ship with the app; whoever wants it downloads it to their phone.',
    },
    uses: [USE.balagha, USE.books, USE.darkSea],
  },
  {
    id: 'tafsir-mawdui', group: 'books', files: ['shared/data/quran/surahTopics.json'],
    title: { ar: 'التفسير الموضوعي لسور القرآن الكريم', en: 'al-Tafsir al-Mawdu‘i li-Suwar al-Quran al-Karim' },
    author: { ar: 'نخبة من علماء التفسير وعلوم القرآن، بإشراف مصطفى مسلم', en: 'a group of scholars, ed. Mustafa Muslim' },
    edition: 'جامعة الشارقة، ١٤٣١هـ/٢٠١٠م، ١٠ مجلدات', link: { url: 'https://archive.org/details/20260607_20260607_1233', label: 'archive.org' },
    licence: {
      ar: 'كتاب معاصر. نأخذ منه عناوين أقسام كل سورة ومدى آياتها فقط، مع الجزء والصفحة، ولا ننقل شرحه. أكثرها من ملف السور في الموسوعة القرآنية، والفاتحة والشورى والدخان من الطبعة المصورة.',
      en: 'A contemporary book. We take only the headings of each surah’s sections and their ayah ranges, with volume and page, and none of its explanation. Most come from Quranpedia’s surahs dump; al-Fatiha, al-Shura and al-Dukhan from the scanned print.',
    },
    uses: [USE.topics],
  },
  {
    id: 'tuhfat-al-atfal', group: 'books',
    title: { ar: 'تحفة الأطفال والغلمان في تجويد القرآن', en: 'Tuhfat al-Atfal' }, author: { ar: 'سليمان الجمزوري', en: 'Sulayman al-Jamzuri' },
    edition: 'ضبط الشيخ حسن بن مصطفى الوراقي', link: { url: 'https://islamhouse.com/ar/books/2101', label: 'دار الإسلام' },
    licence: {
      ar: 'المتن في الملك العام. النسخة المكتوبة من مشروع tuhfat-al-atfal على GitHub (novaskilltech)، وقوبلت بطبعة الوراقي.',
      en: 'The poem is in the public domain. The typed text comes from the tuhfat-al-atfal project on GitHub (novaskilltech), checked against al-Warraqi’s edition.',
    },
    uses: [USE.tuhfa],
  },
  {
    id: 'kfgqpc-hafs', group: 'quran', files: ['scripts/quran/buildMushaf.ts', 'data/quran/hafsData_v18.json'],
    title: { ar: 'مصحف المدينة برواية حفص، طبعة ١٤٤١هـ', en: 'The Madinah mushaf, Hafs, 1441 edition' }, author: { ar: 'مجمع الملك فهد لطباعة المصحف الشريف', en: 'King Fahd Glorious Quran Printing Complex' },
    link: { url: 'https://qurancomplex.gov.sa/en/techquran/dev/', label: 'qurancomplex.gov.sa' },
    licence: {
      ar: 'يأذن المجمع باستعمال نص المصحف مجانًا دون تغيير. أخذنا ملف hafsData_v18 من مستودع quran-data-kfgqpc على GitHub.',
      en: 'The Complex allows free use of its mushaf text, unchanged. We took hafsData_v18 from the quran-data-kfgqpc repository on GitHub.',
    },
    uses: [USE.reader],
  },
  {
    id: 'quran-ws-tajweed', group: 'quran', files: ['scripts/quran/buildTajweed.ts', 'scripts/quran/tajweedCorrections.json'],
    title: { ar: 'علامات التجويد من Quran.ws', en: 'Quran.ws tajweed marks' }, author: { ar: 'مشروع Quran.ws', en: 'The Quran.ws project' },
    link: { url: 'https://github.com/quran-ws/quran-tajweed', label: 'quran-ws/quran-tajweed' },
    licence: {
      ar: 'CC BY 4.0. نأخذ منها موضع كل حكم، والألوان ألواننا. نقابل حروفها بنص المصحف عندنا حرفًا حرفًا، وما خالفت فيه بيانات أخرى رجعنا فيه إلى «مصحف التجويد والتحفيظ» المطبوع في دار المعرفة.',
      en: 'CC BY 4.0. We take the place of each rule; the colours are ours. Its letters are checked one by one against our mushaf text, and where other data disagreed we followed the tajweed mushaf printed by Dar al-Ma‘rifa.',
    },
    uses: [USE.tajweed],
  },
  {
    id: 'quran-com', group: 'quran',
    title: { ar: 'واجهة Quran.com البرمجية', en: 'Quran.com API' }, author: { ar: 'مؤسسة القرآن', en: 'Quran Foundation' },
    link: { url: 'https://api-docs.quran.com', label: 'api-docs.quran.com' },
    licence: {
      ar: 'نص مصحف المدينة طبعة ١٤٢١هـ كلمةً كلمة، بشروط استخدام Quran.com. نزّلناه مرة واحدة ولا نتصل بها من التطبيق.',
      en: 'The words of the 1421 Madinah mushaf, under Quran.com’s terms of use. Downloaded once; the app never calls it.',
    },
    uses: [USE.trees],
  },
  {
    id: 'quran-foundation-audio', group: 'quran',
    title: { ar: 'تلاوات الآيات من مؤسسة القرآن', en: 'Ayah recitations from Quran Foundation' }, author: { ar: 'مؤسسة القرآن', en: 'Quran Foundation' },
    link: { url: 'https://api-docs.quran.com/legal/developer-terms/', label: 'api-docs.quran.com' },
    licence: {
      ar: 'بشروط المطورين لمؤسسة القرآن: تُسمع التلاوات داخل التطبيق والموقع ولا تُنشر خارجهما، والمنزَّل منها على الهاتف يُحدَّث بخدمة المزامنة (Content Sync). حقوق كل تلاوة لأصحابها.',
      en: 'Under Quran Foundation’s developer terms: recitations play inside the app and website and are not redistributed, and downloads on the phone are kept current through its Content Sync. Each recording’s rights stay with its owners.',
    },
    uses: [USE.listen],
  },
  {
    id: 'expo-audio', group: 'code',
    title: { ar: 'expo-audio', en: 'expo-audio' }, author: { ar: 'Expo', en: 'Expo' },
    link: { url: 'https://docs.expo.dev/versions/latest/sdk/audio/', label: 'docs.expo.dev' },
    licence: { ar: 'MIT', en: 'MIT' }, uses: [USE.listen, USE.voice],
  },
  {
    id: 'expo-speech', group: 'code',
    title: { ar: 'expo-speech', en: 'expo-speech' }, author: { ar: 'Expo', en: 'Expo' },
    link: { url: 'https://docs.expo.dev/versions/latest/sdk/speech/', label: 'docs.expo.dev' },
    licence: { ar: 'MIT', en: 'MIT' }, uses: [USE.play],
  },
  {
    id: 'tajweed-v2', group: 'data',
    title: { ar: 'نموذج HisnLabs Tajweed v2 لسماع التلاوة', en: 'HisnLabs Tajweed v2 recitation model' },
    author: { ar: 'HisnLabs', en: 'HisnLabs' },
    link: { url: 'https://huggingface.co/Hisnlabs/tajweed-v2', label: 'huggingface.co' },
    licence: {
      ar: 'Apache-2.0. يُنزَّل مرة واحدة ويعمل على الجهاز فقط.',
      en: 'Apache-2.0. Downloaded once; it runs on the device only.',
    },
    uses: [USE.voice],
  },
  {
    id: 'quran-asr-small', group: 'data',
    title: { ar: 'نموذج quran-asr-small لمراجعة الحروف المسموعة', en: 'quran-asr-small recitation model' },
    author: { ar: 'Abdou', en: 'Abdou' },
    link: { url: 'https://huggingface.co/Abdou/quran-asr-small', label: 'huggingface.co' },
    licence: {
      ar: 'MIT. يُنزَّل مرة واحدة ويعمل على الجهاز فقط.',
      en: 'MIT. Downloaded once; it runs on the device only.',
    },
    uses: [USE.voice],
  },
  {
    id: 'onnxruntime-react-native', group: 'code',
    title: { ar: 'ONNX Runtime React Native', en: 'ONNX Runtime React Native' }, author: { ar: 'Microsoft', en: 'Microsoft' },
    link: { url: 'https://onnxruntime.ai', label: 'onnxruntime.ai' },
    licence: { ar: 'MIT', en: 'MIT' }, uses: [USE.voice],
  },
  {
    id: 'tanzil', group: 'quran',
    title: { ar: 'تنزيل، الرسم العثماني', en: 'Tanzil, Uthmani text' },
    edition: 'الإصدار ١٫٠٫٢', link: { url: 'https://tanzil.net', label: 'tanzil.net' },
    licence: {
      ar: 'ترخيص تنزيل: يجوز النسخ والنشر دون تغيير النص، مع ذكر المصدر والرابط.',
      en: 'Tanzil licence: copying and distribution allowed without changing the text, with credit and a link back.',
    },
    uses: [USE.words],
  },
  {
    id: 'kfgqpc-riwayat', group: 'quran',
    title: { ar: 'نصوص المجمع لسبع روايات', en: 'The Complex’s texts of seven riwayat' },
    edition: 'قالون، ورش، البزي، قنبل، الدوري، السوسي، شعبة', link: { url: 'https://github.com/fawazahmed0/quran-api', label: 'fawazahmed0/quran-api' },
    licence: {
      ar: 'منشورة في الملك العام (Unlicense). تُستعمل لتصحيح الموضع الذي تختلف فيه بيانات القراءات، ولنقل تشكيل القراءة كاملًا من رواية تقرأ بها.',
      en: 'Released into the public domain (Unlicense). Used to settle places where the readings data disagrees, and to copy a reading\'s full tashkeel from a riwaya that reads it.',
    },
    uses: [USE.qiraat],
  },
  {
    id: 'hadith-api', group: 'data',
    title: { ar: 'hadith-api: نصا صحيح البخاري وصحيح مسلم', en: 'hadith-api: the texts of Sahih al-Bukhari and Sahih Muslim' },
    edition: 'الإصدار ١ (ara-bukhari وara-muslim)', link: { url: 'https://github.com/fawazahmed0/hadith-api', label: 'fawazahmed0/hadith-api' },
    licence: {
      ar: 'منشورة في الملك العام (Unlicense). تُستعمل لمقابلة ترقيم عبد الباقي في نسختنا من الصحيحين فقط، ولا يُعرض من نصها شيء.',
      en: 'Released into the public domain (Unlicense). Used only to check Abd al-Baqi’s numbering in our copy of the two Sahihs; none of its text is shown.',
    },
    uses: [USE.sahih],
  },
  {
    id: 'shamela-sadi', group: 'data',
    title: { ar: 'المكتبة الشاملة: تفسير السعدي (الكتاب ٤٢)', en: 'Shamela: al-Sa‘di’s tafsir (book 42)' },
    edition: 'مؤسسة الرسالة ١٤٢٠هـ/٢٠٠٠م، ترقيم الكتاب موافق للمطبوع؛ من نسخة turath.io، ٢٠٢٦-١١-١٥', link: shamela(42),
    licence: {
      ar: 'نص السعدي في الملك العام. نأخذ منه فقط ما انقطع من ملف الموسوعة القرآنية في سبعة مواضع، دون الحواشي.',
      en: 'Al-Sa‘di’s text is in the public domain. We take from it only what Quranpedia’s dump cuts off in seven passages, without the footnotes.',
    },
    uses: [USE.tafsir],
  },
  {
    id: 'quranpedia', group: 'data', files: ['shared/data/quran/surahTopics.json', 'scripts/quran/buildQiraat.ts', 'shared/data/quiz/held.json'],
    title: { ar: 'الموسوعة القرآنية: ملفات القراءات والتفسير والسور', en: 'Quranpedia: the qira’at, tafsir and surahs dumps' },
    edition: 'القراءات إصدار ٢٠٢٦-١٢-٢٢، تفسير السعدي إصدار ٢٠٢٦-١٢-٢٢، السور إصدار ٢٠٢٦-١٢-٢٢، الصرف والإعراب النحوي إصدار ٢٠٢٦-١١-١٤، التبيان للعكبري إصدار ٢٠٢٦-٠٨-١٠ وأرقام صفحاته من إصدار ٢٠٢٦-١٢-٢٢، الكشاف إصدار ٢٠٢٦-٠٨-١٠', link: { url: 'https://quranpedia.net/dumps', label: 'quranpedia.net' },
    licence: {
      ar: 'رخصة الموسوعة: الاستعمال داخل التطبيقات لا يشترط الإسناد، ونذكرها مع الإصدار على كل حال. نشر البيانات ملفًا للتنزيل يلزم فيه ذكرها مع الرابط ورقم الإصدار.',
      en: 'Quranpedia’s licence: use inside apps needs no credit, and we credit it with the version anyway. Republishing the data as a download needs the name, a link and the version.',
    },
    uses: [USE.qiraat, USE.reader, USE.tafsir, USE.topics, USE.irab, USE.qiraatQuiz, USE.qiraatWhoQuiz],
  },
  {
    id: 'gharib-ibn-qutaybah', group: 'books', files: ['scripts/quran/buildGharib.ts', 'shared/data/quran/meaningBooks.json'],
    title: { ar: 'تفسير غريب القرآن', en: 'Tafsir Gharib al-Quran' }, author: { ar: 'ابن قتيبة الدينوري', en: 'Ibn Qutaybah' },
    edition: 'تحقيق السيد أحمد صقر، دار الكتب العلمية، ١٣٩٨هـ/١٩٧٨م', link: shamela(3259),
    licence: {
      ar: 'توفي المؤلف سنة ٢٧٦هـ، فنصه في الملك العام. نعرض كلامه وحده بلا حواشي المحقق، من نسخة المكتبة الشاملة التي نشرها موقع تراث، مع رقم الصفحة ورابطها. كل خيار في اختبار «ما المعنى؟» من كلامه.',
      en: 'The author died in 889, so his text is in the public domain. We show his words alone, without the editor’s notes, from the Shamela copy published by Turath, with the page number and a link. Every choice in the «what does it mean?» quiz is his own wording.',
    },
    uses: [USE.meaning, USE.meaningQuiz, USE.drawn],
  },
  {
    id: 'mufradat-raghib', group: 'books', files: ['shared/data/quran/mufradat.js', 'shared/data/quran/mufradat.d.ts', 'shared/data/quran/meaningBooks.json'],
    title: { ar: 'المفردات في غريب القرآن', en: 'al-Mufradat fi Gharib al-Quran' }, author: { ar: 'الراغب الأصفهاني', en: 'al-Raghib al-Isfahani' },
    edition: 'تحقيق صفوان عدنان الداودي، دار القلم والدار الشامية، الطبعة الأولى ١٤١٢هـ', link: shamela(23636),
    licence: {
      ar: 'توفي المؤلف سنة ٥٠٢هـ، فنصه في الملك العام. نعرض مادته كاملة تحت عنوانه، كلامه وحده بلا حواشي المحقق، من نسخة المكتبة الشاملة التي نشرها موقع تراث، مع رقم الصفحة ورابطها. وتوصل الكلمة بمادتها من جذرها في المدونة القرآنية العربية.',
      en: 'The author died in 1108, so his text is in the public domain. We show his whole article under his own heading, his words alone without the editor’s notes, from the Shamela copy published by Turath, with the page number and a link. A word is linked to its article by its root in the Quranic Arabic Corpus.',
    },
    uses: [USE.meaning, USE.darkSea, USE.drawn],
  },
  {
    id: 'mukhtar-razi', group: 'books', files: ['scripts/lexicon/aliases.json', 'scripts/lexicon/mukhtar.ts', 'shared/data/quiz/held.json'],
    title: { ar: 'مختار الصحاح', en: 'Mukhtar al-Sihah' }, author: { ar: 'زين الدين الرازي', en: 'Zayn al-Din al-Razi' },
    edition: 'تحقيق يوسف الشيخ محمد، المكتبة العصرية والدار النموذجية، الطبعة الخامسة ١٤٢٠هـ/١٩٩٩م', link: shamela(23193),
    licence: {
      ar: 'توفي المؤلف سنة ٦٦٦هـ، فنصه في الملك العام. نعرض مادته كما طُبعت في هذه الطبعة، من نسخة المكتبة الشاملة التي نشرها موقع تراث، مع رقم الصفحة ورابطها. وتوصل الكلمة بمادتها من جذرها في المدونة القرآنية العربية.',
      en: 'The author died in 1268, so his text is in the public domain. We show his entry as this edition prints it, from the Shamela copy published by Turath, with the page number and a link. A word is linked to its entry by its root in the Quranic Arabic Corpus.',
    },
    uses: [USE.wordBooks, USE.drawn],
  },
  {
    id: 'maqayis-ibn-faris', group: 'books', files: ['scripts/lexicon/maqayis.ts'],
    title: { ar: 'مقاييس اللغة', en: 'Maqayis al-Lugha' }, author: { ar: 'أحمد بن فارس', en: 'Ahmad ibn Faris' },
    edition: 'تحقيق عبد السلام محمد هارون، دار الفكر، ١٣٩٩هـ/١٩٧٩م', link: shamela(21710),
    licence: {
      ar: 'توفي المؤلف سنة ٣٩٥هـ، فنصه في الملك العام. نعرض مادته كاملة تحت عنوانها، كلامه وحده بلا حواشي المحقق، من نسخة المكتبة الشاملة التي نشرها موقع تراث، مع الجزء والصفحة. يُنزَّل الكتاب من المكتبة لمن أراده، وتوصل الكلمة بمادتها من جذرها في المدونة القرآنية العربية.',
      en: 'The author died in 1004, so his text is in the public domain. We show his whole entry under its heading, his words alone without the editor’s notes, from the Shamela copy published by Turath, with volume and page. Readers download the book from the library if they want it; a word is linked to its entry by its root in the Quranic Arabic Corpus.',
    },
    uses: [USE.wordBooks],
  },
  {
    id: 'spruner-menke', group: 'data', files: ['data/entities/lands.json', 'shared/data/battles/lands.json'],
    title: { ar: 'أطلس شبرونر ومنكه، الخريطة ٧٨: بلاد الإسلام من الهجرة إلى سقوط الأمويين', en: 'Spruner-Menke, Hand-Atlas, map 78: the lands of Islam from the Hijra to the fall of the Umayyads' },
    author: { ar: 'تيودور منكه', en: 'Theodor Menke' },
    edition: 'الطبعة الثالثة، غوتا، ١٨٨٠، والخريطة مطبوعة سنة ١٨٧٧', link: { url: 'https://commons.wikimedia.org/wiki/File:Spruner-Menke_Handatlas_1880_Karte_78.jpg', label: 'ويكيميديا كومنز' },
    licence: { ar: 'ملك عام. نقلنا منها خطوط الحدود، وهي تقريبية.', en: 'Public domain. We traced the border lines from it; they are approximate.' }, uses: [USE.battles],
  },
  {
    id: 'natural-earth', group: 'data', files: ['shared/data/battles/land.json'],
    title: { ar: 'Natural Earth: اليابسة بمقياس ١:٥٠ مليون', en: 'Natural Earth: 1:50m land' },
    edition: 'ne_50m_land، مقصوصة على ما بين مصر وفارس', link: { url: 'https://www.naturalearthdata.com', label: 'naturalearthdata.com' },
    licence: { ar: 'ملك عام.', en: 'Public domain.' }, uses: [USE.battles],
  },
  {
    id: 'blue-marble', group: 'data', files: ['mobile/assets/maps/', 'scripts/battles/relief_tiles.py'],
    title: { ar: 'Blue Marble Next Generation: ألوان الأرض من القمر الصناعي', en: 'Blue Marble: Next Generation, land colours from satellite' },
    edition: 'يوليو ٢٠٠٤، ٥٠٠ متر لكل نقطة، مقصوصة على ما بين مصر وفارس؛ منها مواضع الرمال والخضرة في الخريطة المرسومة', link: { url: 'https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/', label: 'science.nasa.gov' },
    licence: {
      ar: 'صور ناسا متاحة للاستعمال مع ذكر المصدر: NASA Earth Observatory، ريتو شتوكلي (Reto Stöckli).',
      en: 'NASA imagery, free to use with credit: NASA Earth Observatory, Reto Stöckli.',
    },
    uses: [USE.battles],
  },
  {
    id: 'natural-earth-coast', group: 'data', files: ['mobile/assets/maps/', 'scripts/battles/relief_tiles.py'],
    title: { ar: 'Natural Earth: السواحل والجزر والبحيرات والأنهار بمقياس ١:١٠ ملايين', en: 'Natural Earth: 1:10m coasts, islands, lakes and rivers' },
    edition: 'ne_10m_land وne_10m_minor_islands وne_10m_lakes وne_10m_rivers_lake_centerlines، بلا بحيرات السدود الحديثة', link: { url: 'https://www.naturalearthdata.com', label: 'naturalearthdata.com' },
    licence: { ar: 'ملك عام.', en: 'Public domain.' }, uses: [USE.battles],
  },
  {
    id: 'terrain-tiles', group: 'data', files: ['mobile/assets/maps/', 'scripts/battles/relief_tiles.py', 'scripts/battles/buildReliefTiles.ts'],
    title: { ar: 'بلاطات الارتفاع (Terrain Tiles) على AWS: SRTM وGMTED2010 وETOPO1', en: 'Terrain Tiles on AWS: SRTM, GMTED2010 and ETOPO1' },
    edition: 'terrarium، المستوى ٦، لما بين مصر وفارس؛ منها مواضع الجبال', link: { url: 'https://registry.opendata.aws/terrain-tiles/', label: 'registry.opendata.aws' },
    licence: {
      ar: 'ملك عام: بيانات SRTM وGMTED2010 بإذن هيئة المساحة الجيولوجية الأمريكية (USGS)، وETOPO1 من الإدارة الوطنية للمحيطات والغلاف الجوي (NOAA).',
      en: 'Public domain: SRTM and GMTED2010 data courtesy of the U.S. Geological Survey; ETOPO1 from the U.S. National Oceanic and Atmospheric Administration.',
    },
    uses: [USE.battles],
  },
  {
    id: 'geonames', group: 'data', files: ['data/entities/places/'],
    title: { ar: 'GeoNames: معجم الأماكن الجغرافية', en: 'GeoNames geographical database' },
    edition: 'ملفات البلدان من download.geonames.org، ٢٠٢٦-١١-٢٣؛ لكل موضع رقم سجله', link: { url: 'https://www.geonames.org', label: 'geonames.org' },
    licence: {
      ar: 'رخصة المشاع الإبداعي، النسبة ٤٫٠ (CC BY 4.0). منها إحداثيات المواضع التي تسمّيها الكتب على خرائط الغزوات.',
      en: 'Creative Commons Attribution 4.0 (CC BY 4.0). The coordinates of the places the books name, on the battle maps.',
    },
    uses: [USE.battles],
  },
  {
    id: 'quranic-arabic-corpus', group: 'data', files: ['shared/data/quran/irab.js', 'shared/data/quran/irab.d.ts'],
    title: { ar: 'المدوّنة القرآنية العربية', en: 'Quranic Arabic Corpus' }, author: { ar: 'Kais Dukes، جامعة ليدز', en: 'Kais Dukes, University of Leeds' },
    edition: 'التحليل الصرفي، الإصدار ٠٫٤', link: { url: 'https://corpus.quran.com', label: 'corpus.quran.com' },
    licence: { ar: 'GNU GPL، مع إبقاء حقوق النشر والرابط دون تغيير.', en: 'GNU GPL, with the copyright notice and link kept unchanged.' },
    uses: [USE.words, { ar: 'الجذور في الأشجار', en: 'roots in the trees', href: '/quran/branches' }, USE.irab, USE.meaning, USE.irabQuiz, USE.rahman],
  },
  {
    id: 'quranic-treebank', group: 'data', files: ['shared/data/quran/irab.js', 'shared/data/quran/irab.d.ts'],
    title: { ar: 'الشجرة النحوية للقرآن', en: 'The Quranic Treebank' }, author: { ar: 'NoorBayan، على المدوّنة القرآنية', en: 'NoorBayan, built on the Quranic Arabic Corpus' },
    edition: 'العلاقات النحوية بالعربية، من ملف الموسوعة القرآنية', link: { url: 'https://github.com/NoorBayan/Quranic', label: 'NoorBayan/Quranic' },
    licence: { ar: 'بترخيص MIT. نأخذ منه موقع كل كلمة من الإعراب (خبر، فاعل، صفة…) والكلمة التي تتعلق بها.', en: 'MIT licensed. We take each word’s grammatical role (khabar, fa‘il, sifa…) and the word it attaches to.' },
    uses: [USE.irab, USE.irabQuiz],
  },
  {
    id: 'quran-qcf4', group: 'data', files: ['scripts/quran/buildMushaf.ts'],
    title: { ar: 'أسطر صفحات مصحف المدينة ١٤٤١هـ', en: 'Line layout of the 1441 Madinah mushaf' },
    link: { url: 'https://www.npmjs.com/package/quran-qcf4', label: 'quran-qcf4' },
    licence: { ar: 'بيانات الأسطر بترخيص MIT. لا نستعمل خطوط الصفحات التي فيه.', en: 'The line data is MIT licensed. We do not use its page fonts.' },
    uses: [USE.reader],
  },
  {
    id: 'umm-al-qura', group: 'data',
    title: { ar: 'تقويم أم القرى', en: 'Umm al-Qura calendar' },
    link: { url: 'https://www.ummulqura.org.sa', label: 'ummulqura.org.sa' },
    licence: {
      ar: 'يحسبه نظام الجهاز نفسه (تقويم islamic-umalqura)، فلا ملف بيانات في نمق.',
      en: 'The device’s own calendar (islamic-umalqura) computes it, so Namaq ships no data for it.',
    },
    uses: [USE.hijri],
  },
  {
    id: 'kfgqpc-font', group: 'fonts', files: ['mobile/assets/fonts/UthmanicHafs1Ver18.ttf', 'public/fonts/UthmanicHafs1Ver18.ttf'],
    title: { ar: 'خط حفص العثماني، الإصدار ١٨', en: 'KFGQPC HAFS Uthmanic Script, version 18' }, author: { ar: 'مجمع الملك فهد لطباعة المصحف الشريف', en: 'King Fahd Glorious Quran Printing Complex' },
    link: { url: 'https://qurancomplex.gov.sa/en/techquran/dev/', label: 'qurancomplex.gov.sa' },
    licence: { ar: 'رخصة المجمع: الاستعمال والنسخ والتوزيع مجانًا، دون بيع أو تعديل.', en: 'The Complex’s licence: free to use, copy and distribute, not to sell or change.' },
    uses: [{ ar: 'كل نص قرآني', en: 'all Quran text' }],
  },
  {
    id: 'amiri', group: 'fonts', files: ['mobile/assets/fonts/Amiri-Regular.ttf', 'mobile/assets/fonts/Amiri-Bold.ttf'],
    title: { ar: 'خط أميري', en: 'Amiri' }, author: { ar: 'خالد حسني', en: 'Khaled Hosny' },
    link: { url: 'https://github.com/aliftype/amiri', label: 'aliftype/amiri' },
    licence: { ar: 'SIL Open Font License 1.1', en: 'SIL Open Font License 1.1' }, uses: [USE.everywhere],
  },
  {
    id: 'aref-ruqaa', group: 'fonts', files: ['mobile/assets/fonts/ArefRuqaa-Bold.ttf'],
    title: { ar: 'خط عارف رقعة', en: 'Aref Ruqaa' }, author: { ar: 'عبد الله عارف وخالد حسني وهيرمان تسابف', en: 'Abdullah Aref, Khaled Hosny, Hermann Zapf' },
    link: { url: 'https://github.com/aliftype/aref-ruqaa', label: 'aliftype/aref-ruqaa' },
    licence: { ar: 'SIL Open Font License 1.1', en: 'SIL Open Font License 1.1' }, uses: [{ ar: 'أسماء القصص على بطاقاتها في «المشاهد»', en: 'the names on the story cards in «المشاهد»' }],
  },
  {
    id: 'gulzar', group: 'fonts', files: ['scripts/covers/Gulzar-Regular.ttf'],
    title: { ar: 'خط گلزار', en: 'Gulzar' }, author: { ar: 'برنا إيزدبناه وفيونا روس وأليس سافوا وسايمون كوزنز', en: 'Borna Izadpanah, Fiona Ross, Alice Savoie, Simon Cozens' },
    link: { url: 'https://github.com/simoncozens/Gulzar', label: 'simoncozens/Gulzar' },
    licence: { ar: 'SIL Open Font License 1.1', en: 'SIL Open Font License 1.1' }, uses: [{ ar: 'عناوين أغلفة المكتبة', en: 'the titles on the library covers' }, { ar: 'ألقاب الأشخاص في التراجم', en: 'the titles of people in the biographies' }],
  },
  {
    id: 'kitab', group: 'fonts', files: ['public/fonts/namaq-honorifics.woff'],
    edition: 'الإصدار ١٫٠٠٠، ومنه نُسخت رموز الترضّي والترحّم (U+FD40–FD4F) إلى ملفَّي خط أميري في التطبيق',
    title: { ar: 'خط كتاب (لرموز مثل ﵁ و﵀)', en: 'Kitab (honorific signs such as ﵁ and ﵀)' }, author: { ar: 'مشروع كاتب', en: 'The Katib Project' },
    link: { url: 'https://github.com/quranacademy/kitab-font', label: 'quranacademy/kitab-font' },
    licence: { ar: 'SIL Open Font License 1.1', en: 'SIL Open Font License 1.1' }, uses: [USE.everywhere],
  },
  {
    id: 'geist-mono', group: 'fonts', websiteOnly: true,
    title: { ar: 'Geist Mono', en: 'Geist Mono' }, author: { ar: 'Vercel', en: 'Vercel' },
    link: { url: 'https://github.com/vercel/geist-font', label: 'vercel/geist-font' },
    licence: { ar: 'SIL Open Font License 1.1', en: 'SIL Open Font License 1.1' }, uses: [{ ar: 'الأرقام في الموقع', en: 'numbers on the website' }],
  },
  {
    id: 'expo', group: 'code',
    title: { ar: 'Expo', en: 'Expo' }, author: { ar: 'Expo', en: 'Expo' },
    link: { url: 'https://github.com/expo/expo', label: 'expo/expo' },
    licence: { ar: 'MIT', en: 'MIT' }, uses: [{ ar: 'تطبيق الهاتف كله، وتحديثاته', en: 'the whole phone app, and its updates' }],
  },
  {
    id: 'fflate', group: 'code',
    title: { ar: 'fflate', en: 'fflate' }, author: { ar: 'Arjun Barrett', en: 'Arjun Barrett' },
    link: { url: 'https://github.com/101arrowz/fflate', label: '101arrowz/fflate' },
    licence: { ar: 'MIT', en: 'MIT' },
    uses: [{ ar: 'فك ضغط قاعدة بيانات الهاتف', en: 'Unpacking the phone database' }],
  },
  {
    id: 'react-native', group: 'code',
    title: { ar: 'React Native', en: 'React Native' }, author: { ar: 'Meta', en: 'Meta' },
    link: { url: 'https://github.com/facebook/react-native', label: 'facebook/react-native' },
    licence: { ar: 'MIT', en: 'MIT' }, uses: [{ ar: 'تطبيق الهاتف كله', en: 'the whole phone app' }],
  },
  {
    id: 'adhan', group: 'code',
    title: { ar: 'adhan-js', en: 'adhan-js' }, author: { ar: 'Batoul Apps', en: 'Batoul Apps' },
    link: { url: 'https://github.com/batoulapps/adhan-js', label: 'batoulapps/adhan-js' },
    licence: { ar: 'MIT. الحساب على الجهاز، وطريقة الهيئة المصرية العامة للمساحة هي الافتراضية.', en: 'MIT. Computed on the device; the Egyptian General Authority of Survey method is the default.' },
    uses: [USE.prayer],
  },
  {
    id: 'lucide', group: 'code',
    title: { ar: 'أيقونات Lucide', en: 'Lucide icons' },
    link: { url: 'https://lucide.dev', label: 'lucide.dev' },
    licence: { ar: 'ISC', en: 'ISC' }, uses: [USE.everywhere],
  },
  ...GALAXY_PAPERS.map((paper): Source => ({
    id: paper.id, group: 'books', title: { ar: paper.title, en: paper.title }, author: { ar: paper.authors, en: paper.authors }, edition: paper.journal,
    link: { url: paper.url, label: paper.url.includes('arxiv') ? 'arXiv' : 'NASA ADS' },
    licence: {
      ar: `نأخذ منه الفيزياء التي يرسم بها التطبيق المجرة (${paper.drawn.ar})، ولا ننقل من نصه شيئًا.`,
      en: `We take from it the physics the app draws the galaxy with (${paper.drawn.en}) and copy none of its text.`,
    },
    uses: [USE.galaxy],
  })),
  {
    id: 'react-native-skia', group: 'code',
    title: { ar: 'React Native Skia', en: 'React Native Skia' }, author: { ar: 'Shopify', en: 'Shopify' },
    link: { url: 'https://github.com/Shopify/react-native-skia', label: 'Shopify/react-native-skia' },
    licence: { ar: 'MIT', en: 'MIT' }, uses: [USE.darkSea, USE.galaxy, USE.drawn],
  },
  {
    id: 'd3-force', group: 'code',
    title: { ar: 'd3-force', en: 'd3-force' }, author: { ar: 'Mike Bostock', en: 'Mike Bostock' },
    link: { url: 'https://github.com/d3/d3-force', label: 'd3/d3-force' },
    licence: { ar: 'ISC', en: 'ISC' }, uses: [{ ar: 'رسم الصلات في «العلاقات»', en: 'the drawing of ties in «العلاقات»' }],
  },
  {
    id: 'font-awesome', group: 'code', websiteOnly: true,
    title: { ar: 'أيقونات Font Awesome المجانية', en: 'Font Awesome Free icons' },
    link: { url: 'https://fontawesome.com/license/free', label: 'fontawesome.com' },
    licence: { ar: 'الأيقونات CC BY 4.0، والشيفرة MIT.', en: 'Icons CC BY 4.0, code MIT.' }, uses: [{ ar: 'صفحات الموقع', en: 'website pages' }],
  },
];

export const sourcesIn = (group: SourceGroup) => SOURCES.filter(source => source.group === group);
export const sourceById = (id: string) => SOURCES.find(source => source.id === id);
