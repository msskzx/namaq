const { SCREENS, urlNamed } = await import('../../e2e/featureMap.mjs');
const SKIP = new Set(['/tree-sizes', '/startup', '/privacy', '/attributions', '/quiz/party/000000', '/quiz-answer', '/+not-found', '/read']);
const pages = SCREENS.map((screen, at) => [`page-${String(at).padStart(2, '0')}`, ['go', urlNamed(screen.name)]]).filter(([, [, url]]) => !SKIP.has(url));
export const bars = [
  ['settings-read', ['go', '/read'], ['press', 'إعدادات المصحف'], ['press', 'اللمسات في المصحف']],
  ['settings-recite', ['press', 'تسميع']],
  ['listen-open', ['close'], ['go', '/mushaf?at=33:35'], ['listen', '33:35']],
  ['listen-folded', ['press', 'اطو الشريط في دائرة']],
  ['listen-again', ['press', 'افتح شريط الاستماع']],
  ['listen-repeat', ['press', 'التكرار والقارئ']],
  ['recite-sheet', ['close'], ['press', 'أوقف الاستماع'], ['go', '/read'], ['press', 'تسميع: أخف']],
  ['recite-open', ['press', 'ابدأ التسميع']],
  ['recite-folded', ['press', 'اطو الشريط في دائرة']],
  ['recite-again', ['press', 'افتح أدوات التسميع']],
];
export const overlays = [
  ['read-index', ['press', 'إنهاء التسميع'], ['press', 'فهرس السور والبحث']],
  ['scene-menu', ['close'], ['go', '/scene?id=ukhdud', 5000], ['press', 'شارك مشهد']],
  ['sources', ['go', '/person?slug=abu-bakr-as-siddiq'], ['press', 'المصدر:']],
  ['share', ['close'], ['press', 'شارك أبو بكر الصديق']],
  ['atlas-layers', ['close'], ['go', '/atlas'], ['press', 'السنة ٨'], ['press', 'الطبقات']],
  ['between-filter', ['go', '/between'], ['press', 'اختر الصلات التي تظهر']],
  ['between-add', ['close'], ['press', 'أضف']],
  ['city', ['close'], ['go', '/utilities'], ['press', 'اختر مدينة']],
  ['calendar', ['close'], ['press', 'التقويم الهجري']],
  ['book-index', ['close'], ['go', '/book?id=sadi'], ['press', 'فهرس الكتاب ومحفوظاته']],
  ['interests', ['close'], ['go', '/settings'], ['press', 'اهتماماتي']],
  ['look', ['close'], ['press', 'المظهر']],
  ['hint', ['press', 'طريقة استخدام المصحف']],
  ['scene-ukhdud', ['go', '/scene?id=ukhdud', 5000]],
  ['scene-umar', ['go', '/scene?id=umar', 5000]],
  ['scene-abu-bakr', ['go', '/scene?id=abu-bakr', 5000]],
  ['scene-nur', ['go', '/scene?id=nur', 5000]],
  ['compare-question', ['go', '/quiz/found?kind=COMPARE&at=0']],
  ['branches-question', ['go', '/quiz/found?kind=BRANCHES&at=0']],
  ['nasab-question', ['go', '/quiz/found?kind=TARAJIM_NASAB_FILL&at=0']],
  ['order-question', ['go', '/quiz/found?kind=ORDER&at=0']],
];
export default [...bars, ...overlays, ...pages];
