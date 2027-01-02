// See docs/feature-map.md.
export const SECTIONS = ['القرآن', 'الحديث', 'الرئيسية', 'التراجم', 'المشاهد', 'الاختبارات', 'خارج الشريط'];

export const IN_EVERY_TAB = '(tabs)/(home,quran,hadith,tarajim,library,read,quizzes,scenes)';

export const SCREENS = [
  { file: '(tabs)/(quran)/quran', name: 'القرآن', section: 'القرآن', tabBar: 'القرآن' },
  { file: '(tabs)/(read)/read', name: 'المصحف', section: 'القرآن', from: [['القرآن', 'المصحف']] },
  { file: `${IN_EVERY_TAB}/mushaf`, name: 'المصحف عند آية', section: 'القرآن', from: [['صفحة الآية', 'في المصحف'], ['صفحة الآية', 'مسار السورة', '‹موضوع›']], sample: '?at=2:255' },
  { file: `${IN_EVERY_TAB}/ayat`, name: 'الآيات', section: 'القرآن', from: [['القرآن', 'الآيات']] },
  { file: `${IN_EVERY_TAB}/ayat-surah`, name: 'آيات السورة', section: 'القرآن', from: [['الآيات', '‹اسم السورة›']], sample: '?surah=2' },
  { file: `${IN_EVERY_TAB}/ayah`, name: 'صفحة الآية', section: 'القرآن', from: [['آيات السورة', '‹الآية›'], ['المصحف', '‹اضغط مطولًا على آية›', 'صفحة الآية'], ['الرئيسية', 'افتح صفحة الآية']], sample: '?key=1:1' },
  { file: `${IN_EVERY_TAB}/ayah-part`, name: 'قسم من الآية', section: 'القرآن', from: [['صفحة الآية', '‹باب القسم، مثل كلماتها أو إعرابها›']], sample: '?key=1:2&part=irab' },
  { file: `${IN_EVERY_TAB}/branches`, name: 'متشابهات القرآن', section: 'القرآن', from: [['القرآن', 'متشابهات القرآن'], ['صفحة الآية', 'متشابهاتها']] },
  { file: `${IN_EVERY_TAB}/compare`, name: 'مقارنة السور', section: 'القرآن', from: [['القرآن', 'مقارنة السور'], ['الرئيسية', 'آيتان متشابهتان']] },
  { file: `${IN_EVERY_TAB}/prophets`, name: 'قصص الأنبياء', section: 'القرآن', from: [['القرآن', 'قصص الأنبياء']] },
  { file: `${IN_EVERY_TAB}/prophets/[slug]`, name: 'قصة النبي', section: 'القرآن', from: [['قصص الأنبياء', '‹اسم النبي›']], sample: '/nuh' },
  { file: `${IN_EVERY_TAB}/prophet-text`, name: 'نص قصة النبي', section: 'القرآن', from: [['قصة النبي', 'اقرأ القصة']], sample: '?slug=nuh' },
  { file: `${IN_EVERY_TAB}/prophet-part`, name: 'قسم من قصة النبي', section: 'القرآن', from: [['قصة النبي', '‹القصة في القرآن أو القصة في الأحاديث›']], sample: '?slug=nuh&part=surahs' },
  { file: `${IN_EVERY_TAB}/tuhfa`, name: 'تحفة الأطفال', section: 'القرآن', from: [['القرآن', 'تحفة الأطفال']] },
  { file: `${IN_EVERY_TAB}/words`, name: 'غريب القرآن', section: 'القرآن', from: [['القرآن', 'غريب القرآن']] },
  { file: `${IN_EVERY_TAB}/lexicon`, name: 'المعجم', section: 'القرآن', from: [['القرآن', 'المعجم'], ['المكتبة', 'مختار الصحاح']] },
  { file: `${IN_EVERY_TAB}/lexicon-entry`, name: 'مادة المعجم', section: 'القرآن', from: [['المعجم', '‹مادة›'], ['الكلمة', 'مختار الصحاح', 'افتح المادة']], sample: '?at=2780' },
  { file: `${IN_EVERY_TAB}/word`, name: 'الكلمة', section: 'القرآن', from: [['غريب القرآن', '‹الكلمة›']], sample: '?ids=814' },
  { file: `${IN_EVERY_TAB}/oaths`, name: 'القَسَم في القرآن', section: 'القرآن', from: [['القرآن', 'القَسَم في القرآن']] },
  { file: `${IN_EVERY_TAB}/oath-part`, name: 'نوع من القَسَم', section: 'القرآن', from: [['القَسَم في القرآن', '‹النوع›']], sample: '?part=jaza' },
  { file: `${IN_EVERY_TAB}/terms`, name: 'مصطلحات البلاغة', section: 'القرآن', from: [['القرآن', 'مصطلحات البلاغة']] },
  { file: `${IN_EVERY_TAB}/term`, name: 'المصطلح', section: 'القرآن', from: [['مصطلحات البلاغة', '‹اسم المصطلح›']], sample: '?name=الجناس' },
  { file: `${IN_EVERY_TAB}/qiraat`, name: 'القراءات', section: 'القرآن', from: [['القرآن', 'القراءات']] },
  { file: `${IN_EVERY_TAB}/openings`, name: 'فواتح السور', section: 'القرآن', from: [['القرآن', 'فواتح السور']] },
  { file: `${IN_EVERY_TAB}/opening-kind`, name: 'نوع من فواتح السور', section: 'القرآن', from: [['فواتح السور', '‹النوع›']], sample: '?kind=condition' },
  { file: `${IN_EVERY_TAB}/order`, name: 'الصلة بين السور', section: 'القرآن', from: [['نظم السور', 'الصلة بين السور']] },
  { file: `${IN_EVERY_TAB}/nazm`, name: 'نظم السور', section: 'القرآن', from: [['القرآن', 'نظم السور']] },
  { file: `${IN_EVERY_TAB}/order-views`, name: 'ترتيب السور', section: 'القرآن', from: [['نظم السور', 'ترتيب السور']] },

  { file: '(tabs)/(hadith)/hadith', name: 'الحديث', section: 'الحديث', tabBar: 'الحديث' },
  { file: `${IN_EVERY_TAB}/hadith-book`, name: 'كتاب الحديث', section: 'الحديث', from: [['الحديث', '‹اسم الكتاب›']], sample: '?book=bukhari' },
  { file: `${IN_EVERY_TAB}/hadith-kitab`, name: 'أبواب الكتاب', section: 'الحديث', from: [['كتاب الحديث', '‹كتاب من الصحيح›']], sample: '?book=bukhari&kitab=2' },
  { file: `${IN_EVERY_TAB}/hadith-sahih`, name: 'حديث الصحيح', section: 'الحديث', from: [['أبواب الكتاب', '‹الحديث›'], ['البحث', '‹اكتب من نص الحديث›', '‹الحديث›']], sample: '?book=bukhari&n=1' },
  { file: `${IN_EVERY_TAB}/hadith-forty`, name: 'حديث الأربعين', section: 'الحديث', from: [['كتاب الحديث', '‹الحديث›']], sample: '?n=1' },
  { file: `${IN_EVERY_TAB}/bayquniyya`, name: 'منظومة البيقوني', section: 'الحديث', from: [['الحديث', 'منظومة البيقوني']] },
  { file: `${IN_EVERY_TAB}/hadith-terms`, name: 'مصطلحات الحديث', section: 'الحديث', from: [['منظومة البيقوني', 'المصطلحات'], ['منظومة البيقوني', '‹بيت›'], ['الرئيسية', '‹بطاقة مصطلح›']] },
  { file: `${IN_EVERY_TAB}/hadith-unit`, name: 'رواية الصحيح', section: 'الحديث', from: [['حديث الأربعين', 'المشاهد في صحيح مسلم']], sample: '?unit=muslim-jibril' },
  { file: `${IN_EVERY_TAB}/watch`, name: 'مشاهدة الحديث', section: 'الحديث', covers: 'the hadith plays on the whole screen', from: [['حديث الصحيح', 'شاهد'], ['رواية الصحيح', 'شاهد'], ['القصة', 'شاهد'], ['الرئيسية', 'شاهد على الشاشة كاملة']], sample: '?story=islam-of-dimad&report=0' },

  { file: '(tabs)/(home)/index', name: 'الرئيسية', section: 'الرئيسية', tabBar: 'الرئيسية' },
  { file: `${IN_EVERY_TAB}/search`, name: 'البحث', section: 'الرئيسية', from: [['الرئيسية', 'البحث']] },
  { file: `${IN_EVERY_TAB}/tools`, name: 'الأدوات', section: 'الرئيسية', from: [['الرئيسية', 'الأدوات']] },
  { file: `${IN_EVERY_TAB}/utilities`, name: 'القبلة والأذكار', section: 'الرئيسية', from: [['الأدوات', 'القبلة والصلاة'], ['الأدوات', 'الأذكار'], ['الحديث', 'الأذكار']] },
  { file: `${IN_EVERY_TAB}/dhikr`, name: 'الذكر', section: 'الرئيسية', from: [['القبلة والأذكار', '‹الذكر›'], ['الرئيسية', 'افتح الذكر في الأذكار']], sample: '?occasion=waking&id=waking-life' },
  { file: `${IN_EVERY_TAB}/dhikr-details`, name: 'تفاصيل الذكر', section: 'الرئيسية', from: [['الذكر', 'افتح تفاصيل الذكر']], sample: '?occasion=sleep&id=sleep-side' },
  { file: `${IN_EVERY_TAB}/library`, name: 'مدونتي', section: 'الرئيسية', from: [['الأدوات', 'مدونتي']] },
  { file: '(tabs)/(library)/books', name: 'المكتبة', section: 'الرئيسية', from: [['الأدوات', 'المكتبة']] },
  { file: `${IN_EVERY_TAB}/book`, name: 'الكتاب', section: 'الرئيسية', from: [['المكتبة', '‹اسم الكتاب›'], ['الرئيسية', 'افتح تفسير السعدي']], sample: '?id=sadi' },

  { file: '(tabs)/(tarajim)/tarajim', name: 'التراجم', section: 'التراجم', tabBar: 'التراجم' },
  { file: `${IN_EVERY_TAB}/people`, name: 'كل التراجم', section: 'التراجم', from: [['التراجم', 'كل التراجم'], ['التراجم', '‹اسم المجموعة›']] },
  { file: `${IN_EVERY_TAB}/person`, name: 'الترجمة', section: 'التراجم', from: [['كل التراجم', '‹اسم الشخص›'], ['التراجم', '‹اكتب الاسم في البحث›', '‹اسم الشخص›'], ['حديث الصحيح', '‹اسم الشخص›'], ['مادة المعجم', '‹اسم الشخص›']], sample: '?slug=abu-bakr-as-siddiq' },
  { file: `${IN_EVERY_TAB}/person-titles`, name: 'ألقابه', section: 'التراجم', from: [['الترجمة', 'ألقابه'], ['الترجمة', '‹أحد ألقابه›']], sample: '?slug=abu-ubaydah-ibn-al-jarrah' },
  { file: `${IN_EVERY_TAB}/person-part`, name: 'قسم من الترجمة', section: 'التراجم', from: [['الترجمة', '‹باب القسم، مثل حياته أو أماكنه›']], sample: '?slug=abu-bakr-as-siddiq&part=life' },
  { file: `${IN_EVERY_TAB}/person-ayat`, name: 'آيات في الشخص', section: 'التراجم', from: [['الترجمة', 'آيات فيه']], sample: '?slug=abu-bakr-as-siddiq' },
  { file: `${IN_EVERY_TAB}/virtues`, name: 'المناقب', section: 'التراجم', from: [['الترجمة', 'مناقبه']], sample: '?slug=abu-bakr-as-siddiq' },
  { file: `${IN_EVERY_TAB}/ties`, name: 'الصلات', section: 'التراجم', from: [['الترجمة', 'صلاته', 'افتح صلاته']], sample: '?slug=abu-bakr-as-siddiq' },
  { file: `${IN_EVERY_TAB}/stories`, name: 'قصص السيرة', section: 'التراجم', from: [['التراجم', 'قصص السيرة']] },
  { file: `${IN_EVERY_TAB}/story-chapter`, name: 'باب من قصص السيرة', section: 'التراجم', from: [['قصص السيرة', '‹اسم الباب›']], sample: `?name=${encodeURIComponent('غزوة بدر')}` },
  { file: `${IN_EVERY_TAB}/story`, name: 'القصة', section: 'التراجم', from: [['باب من قصص السيرة', '‹اسم القصة›']], sample: '?slug=islam-of-dimad' },
  { file: `${IN_EVERY_TAB}/battle`, name: 'الغزوة', section: 'التراجم', from: [['الغزوات والمعارك', '‹اسم الغزوة›']], sample: '?slug=badr' },
  { file: `${IN_EVERY_TAB}/battle-part`, name: 'قسم من الغزوة', section: 'التراجم', from: [['الغزوة', '‹باب القسم، مثل خريطتها أو الأعداد›']], sample: '?slug=badr&part=people' },
  { file: `${IN_EVERY_TAB}/battle-report`, name: 'رواية من الغزوة', section: 'التراجم', from: [['الرئيسية', '‹بطاقة من غزوة بدر›']], sample: '?slug=badr&n=3' },
  { file: `${IN_EVERY_TAB}/place`, name: 'صفحة الموضع', section: 'التراجم', from: [['قسم من الغزوة', 'صفحة الموضع']], sample: '?name=بدر' },
  { file: `${IN_EVERY_TAB}/battles`, name: 'الغزوات والمعارك', section: 'التراجم', from: [['التراجم', 'الغزوات والمعارك']] },
  { file: `${IN_EVERY_TAB}/atlas`, name: 'الخريطة', section: 'التراجم', from: [['التراجم', 'الخريطة'], ['قسم من الغزوة', '‹خريطة سنة الغزوة›'], ['صفحة الموضع', '‹الخريطة أعلى الصفحة›'], ['الترجمة', 'أماكنه', 'افتح الخريطة الكاملة']] },
  { file: `${IN_EVERY_TAB}/nasab`, name: 'النسب', section: 'التراجم', from: [['التراجم', 'النسب'], ['الترجمة', 'نسبه']] },
  { file: `${IN_EVERY_TAB}/between`, name: 'العلاقات', section: 'التراجم', from: [['التراجم', 'العلاقات']] },
  { file: `${IN_EVERY_TAB}/life`, name: 'حياتهم معًا', section: 'التراجم', from: [['التراجم', 'حياتهم معًا'], ['الترجمة', 'حياته', 'افتح حياته']] },

  { file: '(tabs)/(scenes)/scenes', name: 'المشاهد', section: 'المشاهد', tabBar: 'المشاهد' },
  { file: `${IN_EVERY_TAB}/scene`, name: 'المشهد', section: 'المشاهد', covers: 'a scene fills the screen', from: [['المشاهد', '‹غلاف المشهد›'], ['صفحة الآية', '‹غلاف المشهد›'], ['حديث الصحيح', '‹غلاف المشهد›'], ['قصة النبي', 'شاهد القصة'], ['قصة النبي', '‹مشهد من القصة›']], sample: '?id=rahman' },
  { file: `${IN_EVERY_TAB}/play`, name: 'لعبة الأطفال', section: 'المشاهد', covers: 'a child plays it on the whole screen', from: [['المشاهد', '‹غلاف اللعبة›']], sample: '?game=hear' },

  { file: '(tabs)/(quizzes)/quizzes', name: 'الاختبارات', section: 'الاختبارات', from: [['الرئيسية', 'الاختبارات']] },
  { file: '(tabs)/(quizzes)/quiz/science', name: 'العلم', section: 'الاختبارات', from: [['الاختبارات', '‹اسم العلم›']], sample: '?id=history' },
  { file: '(tabs)/(quizzes)/quiz/missed', name: 'عادت إليك', section: 'الاختبارات', from: [['الاختبارات', 'عادت إليك']] },
  { file: '(tabs)/(quizzes)/quiz/found', name: 'سؤال من البحث', section: 'الاختبارات', from: [['الاختبارات', 'ابحث في الاختبارات', '‹سؤال›']], sample: '?kind=TARAJIM_KUNYA&at=0' },
  { file: `${IN_EVERY_TAB}/quiz-answer`, name: 'جواب السؤال', section: 'الاختبارات', from: [['الرئيسية', '‹سؤال أجبته›', 'افتح الجواب كاملًا']] },
  { file: '(tabs)/(quizzes)/quiz/solo', name: 'اختبار فردي', section: 'الاختبارات', from: [['الاختبارات', 'اختبار فردي']] },
  { file: '(tabs)/(quizzes)/quiz/play', name: 'الاختبار', section: 'الاختبارات', covers: 'a quiz in progress is left only on purpose', from: [['اختبار فردي', 'ابدأ الاختبار']] },
  { file: '(tabs)/(quizzes)/quiz/party/index', name: 'اختبار جماعي', section: 'الاختبارات', from: [['الاختبارات', 'اختبار جماعي']] },
  { file: '(tabs)/(quizzes)/quiz/party/[code]', name: 'غرفة الاختبار الجماعي', section: 'الاختبارات', covers: 'a group room in progress is left only on purpose', from: [['اختبار جماعي', 'ابدأ'], ['اختبار جماعي', 'انضم']], sample: '/000000' },

  { file: `${IN_EVERY_TAB}/settings`, name: 'الإعدادات', section: 'الرئيسية', from: [['الرئيسية', 'الإعدادات']] },
  { file: `${IN_EVERY_TAB}/about`, name: 'عن نمق', section: 'الرئيسية', from: [['الإعدادات', 'عن نمق']] },
  { file: `${IN_EVERY_TAB}/privacy`, name: 'سياسة الخصوصية', section: 'الرئيسية', from: [['الإعدادات', 'سياسة الخصوصية']] },
  { file: `${IN_EVERY_TAB}/attributions`, name: 'المصادر والتراخيص', section: 'الرئيسية', from: [['الإعدادات', 'المصادر والتراخيص']] },
  { file: `${IN_EVERY_TAB}/startup`, name: 'زمن الفتح', section: 'الرئيسية', from: [['الإعدادات', 'زمن الفتح']] },
  { file: '+not-found', name: 'صفحة غير موجودة', section: 'خارج الشريط', covers: 'an address the app does not know, with only a way home', unlinked: 'an old or mistyped link opens it' },
  { file: 'tree-sizes', name: 'مقاسات الأشجار', section: 'خارج الشريط', covers: 'a tool for measuring the trees, not a page of the app', unlinked: 'npm run tree-sizes opens it to measure every tree' },
];

export const urlOf = file => `/${file.split('/').filter(part => !/^\(.*\)$/.test(part) && part !== 'index').join('/')}`;

export function urlNamed(name) {
  const screen = SCREENS.find(each => each.name === name);
  if (!screen) return null;
  const url = urlOf(screen.file);
  const sample = screen.sample ?? '';
  return sample.startsWith('/') ? url.replace(/\/\[[^\]]+\]$/, sample) : url + sample;
}

export function nameAt(pathname) {
  const match = SCREENS.find(screen => new RegExp(`^${urlOf(screen.file).replace('+', '\\+').replace(/\[[^\]]+\]/g, '[^/]+')}/?$`).test(pathname));
  return match?.name ?? null;
}

const ids = new Map(SCREENS.map((screen, i) => [screen.name, `s${i}`]));
const quote = text => `"${text.replaceAll('"', '#quot;')}"`;

function diagram(section) {
  const own = SCREENS.filter(screen => screen.section === section);
  const lines = ['```mermaid', 'flowchart TB'];
  const drawn = new Set();
  const node = (name, outside) => {
    if (drawn.has(name)) return;
    drawn.add(name);
    lines.push(`  ${ids.get(name)}${outside ? `([${quote(name)}])` : `[${quote(name)}]`}`);
    if (outside) lines.push(`  class ${ids.get(name)} elsewhere`);
  };
  for (const screen of own) node(screen.name, false);
  for (const screen of own) {
    if (screen.tabBar) {
      lines.push(`  bar${ids.get(screen.name)}{{${quote(`شريط التبويب: ${screen.tabBar}`)}}} --> ${ids.get(screen.name)}`);
    }
    for (const [at, ...taps] of screen.from ?? []) {
      node(at, SCREENS.find(each => each.name === at).section !== section);
      lines.push(`  ${ids.get(at)} -- ${quote(taps.join(' ← '))} --> ${ids.get(screen.name)}`);
    }
  }
  lines.push('  classDef elsewhere stroke-dasharray: 4 3', '```');
  return lines.join('\n');
}

export function renderDoc({ shared, pageOf, sharedAcross, rules }) {
  const table = SCREENS.map(screen => {
    const ways = screen.tabBar ? `شريط التبويب: ${screen.tabBar}`
      : screen.unlinked ? `لا يُفتح من التطبيق (${screen.unlinked})`
      : screen.from.map(([at, ...taps]) => `${at} ← ${taps.join(' ← ')}`).join('<br>');
    const bar = screen.covers ? `covered: ${screen.covers}` : 'shown';
    return `| [${screen.name}](feature-map/${pageOf(screen)}.md) | \`${urlNamed(screen.name)}\` | ${bar} | ${ways} | \`mobile/src/app/${screen.file}.tsx\` |`;
  });
  return `# The app's feature map

Every screen of the phone app, by the name a person would give it, and the tap that opens it. Each screen's name below
leads to its own page: the ways in, every button and card that opens another screen, and its sheets. Use these names when
talking about the app and with \`npm run phone -- open <name>\`. This file is written by \`npm run feature-map\` from
[e2e/featureMap.mjs](../e2e/featureMap.mjs); \`e2e/featureMap.test.ts\` fails when a route file in \`mobile/src/app\` is
missing from the map, when a fixed label in the map no longer appears in the app's code, when a screen cannot be
reached from the tab bar, or when this file is out of date.

On the arrows, \`←\` separates taps made one after another, and a label in ‹› is not fixed text: what a row shows (a
name, a title), something typed into the search, or a gesture. A rounded, dashed box is a screen from another section
that leads in.

A section groups screens by topic under the tab bar button that leads to them. The tab bar shows on every screen
(owner, 2026-11-29), except the few that fill the whole screen on purpose; the table marks those \`covered\` with the
reason. A quiz in progress and the group room stay in the quizzes stack, where the bar hides itself (\`HIDES_BAR\` in
\`mobile/src/lib/tabGroups.ts\`), so a page opened from them opens over them and back returns there. A screen opened from many tabs, such as «صفحة الآية», lives in
\`${IN_EVERY_TAB}\`, so it opens inside the tab the person is in and the way back returns there.
The mushaf also slides the bar away while a person reads.

${SECTIONS.map(section => `## ${section}\n\n${diagram(section)}`).join('\n\n')}

## Every screen

| Screen | Opens with | Tab bar | Reached from | File |
| --- | --- | --- | --- | --- |
${table.join('\n')}

## On almost every screen

What the bars and menus that nearly every screen draws can open. Each screen's page leaves these out.

${shared}

## Rules

The owner agreed these on 2026-11-28. \`e2e/featureRules.test.ts\` checks them against the links found in the code
(\`e2e/featureRules.mjs\`). What breaks a rule today is listed in \`e2e/featureRules.baseline.json\`, which may only
shrink: a new break fails the test, and a fixed one must leave the list. A page of one thing (a person, a battle, a
story, a Sahih hadith, an ayah, a prophet's story) opens only through its helper in \`mobile/src/lib/ways.ts\`, so the
same thing opens the same way from every place.

${rules}

Two rules only the running app can show. \`e2e/app/featureCrawl.spec.ts\` (part of \`npm run test:ui\`) opens every
screen above with its sample, on a fixed day, scrolls it, finds each text that is a whole name of a person, a battle or
a sira story (\`e2e/featureCrawl.mjs\`), and taps it, or the control in its card that names it (a card's
«افتح ترجمة …»). Breaks known today are in \`e2e/featureCrawl.baseline.json\`, which only shrinks.

- A person's name opens their page wherever it shows. One exception: the hero's name at the top of a scene's poster
  («سلمان الفارسي» on «إسلام سلمان وعتقه») is the card's title, and a tap on it opens that same scene.
- A battle or a story opens its own page, never a sheet or a page built for the place. Two
  exceptions: on «قصص السيرة» a card named after one of al-Bukhari's chapters («غزوة بدر») opens that same chapter, whose
  page leads to the battle, and a card with a scene's own title («بئر الحديبية») opens that scene.

Out of both: a choice in a question (picking it answers), a name picked into a field (the chip with «إزالة»), a name
inside a line of text (a book's words, where a marked name stays part of the text), a button whose label only mentions
a name («ارسم نسب …»), and the drawings that pick a person on a tap and open the page from «ترجمته» (\`PICKS\`:
الصلات, العلاقات). Sheets and the home feed on other days are not walked by the test; \`npm run feature-crawl\`
walks the same screens from \`mobile/dist-phone\` (built by \`npm run phone -- start\`), and \`DAYS=14 npm run
feature-crawl -- الرئيسية\` walks the feed on fourteen days.

## How the links are found

\`e2e/featureLinks.mjs\` reads every file in \`mobile/src\` and finds each place that opens a screen: a router call,
\`goTo\`, \`openInTab\`, or a function that ends in one (\`openSahih\`, \`openAyahPage\`, …), and each sheet a screen draws (a component
whose name ends in \`Sheet\`). It gives each the label on the button around it, when the label is written there. Then it
follows what each route file uses, function by function, to tell which screens show it. A link drawn by a piece that
${sharedAcross} screens or more use goes under "On almost every screen". A route that depends on what the card holds
(\`openIntent\`) is listed once for each route it can take, and each route keeps how its own call opens it: \`goTo\`
(pushed in the open tab, or a switch to a hub), \`inTab\` (\`openInTab\`), \`push\`, \`navigate\`, \`replace\` or \`dismissTo\`. A screen whose ayat open the ayah menu on a long press
(\`AyahMenuPress\`) counts as opening «صفحة الآية». \`docs/feature-map/links.json\` holds every link for agents to
search.

## Adding a screen

Add the route file, then an entry in \`SCREENS\` in \`e2e/featureMap.mjs\`, and run \`npm run feature-map\`:

- \`file\`: the route file under \`mobile/src/app\`, without \`.tsx\`.
- \`name\`: what a person would call the screen. It must be unique.
- \`section\`: the tab bar button whose topic it belongs to, or «خارج الشريط».
- \`tabBar\`: only on the screen a tab bar button opens, the button's label.
- \`from\`: each way in, as the screen a person is on, then the labels tapped there in order. A label in ‹› is what a
  row shows, a typed search or a gesture; every other label must appear in the app's code.
- \`sample\`: for a screen that needs params, a query (\`?slug=badr\`) or a path (\`/musa\`) that gives it something to show. The party room's \`/000000\` is no real room, so it opens on the room's empty state.
- \`covers\`: only for a screen outside \`(tabs)\` or in \`HIDES_BAR\`, why it covers the tab bar.
- \`unlinked\`: why nothing in the app opens the screen, for a tool such as \`tree-sizes\`.
`;
}
