// See docs/feature-map.md.
export const SECTIONS = ['القرآن', 'الحديث', 'الرئيسية', 'التراجم', 'الاختبارات', 'خارج الشريط'];

export const IN_EVERY_TAB = '(tabs)/(home,quran,hadith,tarajim,library,read,quizzes)';

export const SCREENS = [
  { file: '(tabs)/(quran)/quran', name: 'القرآن', section: 'القرآن', tabBar: 'القرآن' },
  { file: '(tabs)/(read)/read', name: 'المصحف', section: 'القرآن', from: [['القرآن', 'المصحف']] },
  { file: `${IN_EVERY_TAB}/mushaf`, name: 'المصحف عند آية', section: 'القرآن', from: [['صفحة الآية', 'في المصحف'], ['صفحة الآية', '‹موضوع من مسار السورة›']], sample: '?at=2:255' },
  { file: '(tabs)/(quran)/ayat', name: 'الآيات', section: 'القرآن', from: [['القرآن', 'الآيات']] },
  { file: '(tabs)/(quran)/ayat-surah', name: 'آيات السورة', section: 'القرآن', from: [['الآيات', '‹اسم السورة›']], sample: '?surah=2' },
  { file: `${IN_EVERY_TAB}/ayah`, name: 'صفحة الآية', section: 'القرآن', from: [['آيات السورة', '‹الآية›'], ['المصحف', '‹اضغط مطولًا على آية›', 'صفحة الآية'], ['الرئيسية', 'افتح صفحة الآية']], sample: '?key=1:1' },
  { file: '(tabs)/(quran)/branches', name: 'متشابهات القرآن', section: 'القرآن', from: [['القرآن', 'متشابهات القرآن'], ['صفحة الآية', 'متشابهات الآية', 'افتح في المتشابهات']] },
  { file: '(tabs)/(quran)/compare', name: 'مقارنة السور', section: 'القرآن', from: [['القرآن', 'مقارنة السور'], ['الرئيسية', 'افتح الآيات المتشابهة']] },
  { file: '(tabs)/(quran)/prophets', name: 'قصص الأنبياء', section: 'القرآن', from: [['القرآن', 'قصص الأنبياء']] },
  { file: `${IN_EVERY_TAB}/prophets/[slug]`, name: 'قصة النبي', section: 'القرآن', from: [['البحث', '‹اكتب اسم النبي›', '‹اسم النبي›'], ['الرئيسية', '‹بطاقة قصة نبي›']], sample: '/musa' },
  { file: '(tabs)/(quran)/tuhfa', name: 'تحفة الأطفال', section: 'القرآن', from: [['القرآن', 'تحفة الأطفال']] },
  { file: '(tabs)/(quran)/words', name: 'ألفاظ القرآن', section: 'القرآن', from: [['القرآن', 'ألفاظ القرآن']] },
  { file: '(tabs)/(quran)/word', name: 'الكلمة', section: 'القرآن', from: [['ألفاظ القرآن', '‹الكلمة›']], sample: '?ids=814' },
  { file: '(tabs)/(quran)/oaths', name: 'الأقسام', section: 'القرآن', from: [['القرآن', 'الأقسام']] },
  { file: '(tabs)/(quran)/scenes', name: 'مشاهد', section: 'القرآن', from: [['الرئيسية', 'مشاهد']] },
  { file: 'scene', name: 'المشهد', section: 'القرآن', covers: 'a scene fills the screen', from: [['مشاهد', '‹غلاف المشهد›']], sample: '?id=rahman' },
  { file: '(tabs)/(quran)/terms', name: 'مصطلحات البلاغة', section: 'القرآن', from: [['القرآن', 'مصطلحات البلاغة']] },
  { file: '(tabs)/(quran)/term', name: 'المصطلح', section: 'القرآن', from: [['مصطلحات البلاغة', '‹اسم المصطلح›']], sample: '?name=الجناس' },
  { file: '(tabs)/(quran)/qiraat', name: 'القراءات', section: 'القرآن', from: [['القرآن', 'القراءات']] },
  { file: '(tabs)/(quran)/openings', name: 'فواتح السور', section: 'القرآن', from: [['القرآن', 'فواتح السور']] },
  { file: '(tabs)/(quran)/order', name: 'ترتيب السور', section: 'القرآن', from: [['القرآن', 'ترتيب السور']] },

  { file: '(tabs)/(hadith)/hadith', name: 'الحديث', section: 'الحديث', tabBar: 'الحديث' },
  { file: '(tabs)/(hadith)/hadith-book', name: 'كتاب الحديث', section: 'الحديث', from: [['الحديث', '‹اسم الكتاب›']], sample: '?book=bukhari' },
  { file: '(tabs)/(hadith)/hadith-kitab', name: 'أبواب الكتاب', section: 'الحديث', from: [['الحديث', '‹كتاب من الصحيح›'], ['كتاب الحديث', '‹كتاب من الصحيح›']], sample: '?book=bukhari&kitab=2' },
  { file: '(tabs)/(hadith)/hadith-sahih', name: 'حديث الصحيح', section: 'الحديث', from: [['أبواب الكتاب', '‹الحديث›'], ['البحث', '‹اكتب من نص الحديث›', '‹الحديث›']], sample: '?book=bukhari&n=1' },
  { file: '(tabs)/(hadith)/hadith-forty', name: 'حديث الأربعين', section: 'الحديث', from: [['الحديث', '‹رقم الحديث›']], sample: '?n=1' },
  { file: '(tabs)/(hadith)/hadith-unit', name: 'رواية الصحيح', section: 'الحديث', from: [['حديث الأربعين', 'المشاهد في صحيح مسلم']], sample: '?unit=muslim-jibril' },

  { file: '(tabs)/(home)/index', name: 'الرئيسية', section: 'الرئيسية', tabBar: 'الرئيسية' },
  { file: '(tabs)/(home)/search', name: 'البحث', section: 'الرئيسية', from: [['الرئيسية', 'البحث']] },
  { file: '(tabs)/(home)/utilities', name: 'الأدوات والأذكار', section: 'الرئيسية', from: [['الرئيسية', 'القبلة'], ['الرئيسية', 'الأذكار']] },
  { file: '(tabs)/(home)/dhikr', name: 'الذكر', section: 'الرئيسية', from: [['الأدوات والأذكار', '‹الذكر›'], ['الرئيسية', 'افتح الذكر في الأذكار']], sample: '?occasion=waking&id=waking-life' },
  { file: '(tabs)/(home)/library', name: 'مدونتي', section: 'الرئيسية', from: [['الرئيسية', 'مدونتي']] },
  { file: '(tabs)/(library)/books', name: 'المكتبة', section: 'الرئيسية', from: [['الرئيسية', 'المكتبة']] },
  { file: '(tabs)/(library)/book', name: 'الكتاب', section: 'الرئيسية', from: [['المكتبة', '‹اسم الكتاب›'], ['الرئيسية', 'افتح تفسير السعدي']], sample: '?id=sadi' },

  { file: '(tabs)/(tarajim)/tarajim', name: 'التراجم', section: 'التراجم', tabBar: 'التراجم' },
  { file: '(tabs)/(tarajim)/people', name: 'كل التراجم', section: 'التراجم', from: [['التراجم', 'كل التراجم']] },
  { file: '(tabs)/(tarajim)/person', name: 'الترجمة', section: 'التراجم', from: [['كل التراجم', '‹اسم الشخص›'], ['التراجم', '‹اكتب الاسم في البحث›', '‹اسم الشخص›']], sample: '?slug=abu-bakr-as-siddiq' },
  { file: '(tabs)/(tarajim)/ties', name: 'الصلات', section: 'التراجم', from: [['الترجمة', 'تنقّل في صلاته']], sample: '?slug=abu-bakr-as-siddiq' },
  { file: '(tabs)/(tarajim)/stories', name: 'قصص السيرة', section: 'التراجم', from: [['التراجم', 'قصص السيرة']] },
  { file: '(tabs)/(tarajim)/story', name: 'القصة', section: 'التراجم', from: [['قصص السيرة', '‹اسم القصة›']], sample: '?slug=islam-of-dimad' },
  { file: '(tabs)/(tarajim)/battles', name: 'الغزوات والمعارك', section: 'التراجم', from: [['التراجم', 'الغزوات والمعارك']] },
  { file: '(tabs)/(tarajim)/battle', name: 'الغزوة', section: 'التراجم', from: [['الغزوات والمعارك', '‹اسم الغزوة›'], ['الأطلس', '‹اسم الغزوة›']], sample: '?slug=badr' },
  { file: '(tabs)/(tarajim)/atlas', name: 'الأطلس', section: 'التراجم', from: [['التراجم', 'الأطلس']] },
  { file: '(tabs)/(tarajim)/nasab', name: 'النسب', section: 'التراجم', from: [['التراجم', 'النسب']] },
  { file: '(tabs)/(tarajim)/between', name: 'بين عدة أشخاص', section: 'التراجم', from: [['التراجم', 'بين عدة أشخاص']] },
  { file: '(tabs)/(tarajim)/life', name: 'حياتهم جنبًا إلى جنب', section: 'التراجم', from: [['التراجم', 'حياتهم جنبًا إلى جنب']] },

  { file: '(tabs)/(quizzes)/quizzes', name: 'الاختبارات', section: 'الاختبارات', tabBar: 'الاختبارات' },
  { file: '(tabs)/(quizzes)/quiz/solo', name: 'اختبار مخصص', section: 'الاختبارات', from: [['الاختبارات', 'اختبار مخصص']] },
  { file: '(tabs)/(quizzes)/quiz/play', name: 'الاختبار', section: 'الاختبارات', covers: 'a quiz in progress is left only on purpose', from: [['اختبار مخصص', 'ابدأ الاختبار']] },
  { file: '(tabs)/(quizzes)/quiz/party/index', name: 'اختبار جماعي', section: 'الاختبارات', from: [['الاختبارات', 'اختبار جماعي']] },
  { file: '(tabs)/(quizzes)/quiz/party/[code]', name: 'غرفة الاختبار الجماعي', section: 'الاختبارات', covers: 'a group room in progress is left only on purpose', from: [['اختبار جماعي', 'ابدأ'], ['اختبار جماعي', 'انضم']], sample: '/000000' },

  { file: '(tabs)/(home)/about', name: 'عن نمق', section: 'الرئيسية', from: [['الرئيسية', 'الإعدادات', 'عن نمق']] },
  { file: '(tabs)/(home)/privacy', name: 'سياسة الخصوصية', section: 'الرئيسية', from: [['الرئيسية', 'الإعدادات', 'سياسة الخصوصية']] },
  { file: '(tabs)/(home)/attributions', name: 'المصادر والتراخيص', section: 'الرئيسية', from: [['الرئيسية', 'الإعدادات', 'المصادر والتراخيص']] },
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
  const match = SCREENS.find(screen => new RegExp(`^${urlOf(screen.file).replace(/\[[^\]]+\]/g, '[^/]+')}/?$`).test(pathname));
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
reason. A quiz in progress and the group room stay in the quizzes tab, where the bar hides itself (\`HIDES_BAR\` in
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
shrink: a new break fails the test, and a fixed one must leave the list. Two more rules wait on a walk through the
running app: a person's name opens their page wherever it shows, and no place builds its own page for something that
has one.

${rules}

## How the links are found

\`e2e/featureLinks.mjs\` reads every file in \`mobile/src\` and finds each place that opens a screen: a router call,
\`toTab\`, or a function that ends in one (\`openSahih\`, \`openAyahPage\`, …), and each sheet a screen draws (a component
whose name ends in \`Sheet\`). It gives each the label on the button around it, when the label is written there. Then it
follows what each route file uses, function by function, to tell which screens show it. A link drawn by a piece that
${sharedAcross} screens or more use goes under "On almost every screen". A route that depends on what the card holds
(\`openIntent\`) is listed once for each route it can take, and each route keeps how its own call opens it: \`tab\`
(\`toTab\`), \`push\`, \`navigate\`, \`replace\` or \`dismissTo\`. A screen whose ayat open the ayah menu on a long press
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
