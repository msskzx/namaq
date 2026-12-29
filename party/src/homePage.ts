import { SLOGAN, WORDMARK } from '../../shared/brand';
import { sitePage } from './sitePage';

const HEADLINE = ['تدبّر القرآن،', 'وتعلّم الحديث والتراجم'];
const DESCRIPTION = HEADLINE.join(' ');

const POSTERS = [
  { file: 'tabuk', name: 'ريح تبوك' },
  { file: 'dimad', name: 'ضماد الأزدي رضي الله عنه، قصة إسلامه' },
  { file: 'citron', name: 'كالأترجة' },
  { file: 'castle', name: 'عبد الله بن عتيك رضي الله عنه في حصن أبي رافع' },
];

type Story = { file: string; name: string; narrow?: true };

const UTHMAN: Story = { file: 'haya', name: 'عثمان بن عفان رضي الله عنه، حياؤه' };
const ALI: Story = { file: 'tasbih', name: 'علي بن أبي طالب رضي الله عنه، خير من خادم' };
const WALL: Story[][] = [
  [{ file: 'hira', name: 'مبعثه ﷺ' }, { ...UTHMAN, narrow: true }, { file: 'castle', name: 'عبد الله بن عتيك رضي الله عنه، في حصن أبي رافع' }, { file: 'dimad', name: 'ضماد الأزدي رضي الله عنه، قصة إسلامه' }],
  [{ file: 'jiwar', name: 'أبو بكر الصديق رضي الله عنه، في جوار ابن الدغنة' }, { ...ALI, narrow: true }, { file: 'hudhayfah', name: 'حذيفة بن اليمان رضي الله عنهما، ليلة الأحزاب' }, { file: 'qiblah', name: 'قِبَلَ البيت' }],
  [{ file: 'sargh', name: 'عمر بن الخطاب رضي الله عنه، حين وقع الوباء' }, { file: 'ukhdud', name: 'أصحاب الأخدود' }, { file: 'night', name: 'أبو هريرة رضي الله عنه، يا ليلةً من طولها' }],
  [UTHMAN, { file: 'qarad', name: 'سلمة بن الأكوع رضي الله عنه، يوم ذي قرد' }, { file: 'khaybar', name: 'غزوة خيبر' }],
  [ALI, { file: 'tabuk', name: 'ريح تبوك' }, { file: 'salman', name: 'سلمان الفارسي رضي الله عنه، رحلته إلى المدينة' }],
];

const QUESTION = {
  ask: 'في أي سنة كانت غزوة بدر؟',
  years: ['٤', '٢', '٧', '٩'],
  answer: '٢',
  source: 'سير أعلام النبلاء للذهبي، السيرة النبوية ١، ص&nbsp;٣٠١',
};

const HAS = {
  quran: [
    ['المصحف', 'بألوان التجويد، وتسميع تخفي فيه الآيات وتظهرها واحدة واحدة'],
    ['صفحة الآية', 'التفسير والإعراب والبلاغة ومعاني الكلمات'],
    ['متشابهات القرآن', 'الآيات التي تشبه الآية، وما قاله أهل المتشابه فيها'],
    ['القراءات والتجويد', 'مواضع الخلاف لكل قارئ وراوٍ، ومنظومة تحفة الأطفال'],
    ['نظم السور واللغة', 'ترتيب السور ومقارنتها، والغريب والمعجم والبلاغة'],
    ['قصص الأنبياء', 'كما جاءت في السور'],
  ],
  hadith: [
    ['صحيح البخاري وصحيح مسلم', 'بكتبهما وأبوابهما، مع البحث في النص'],
    ['الأربعون النووية', 'مع كل حديث نصه في الكتب التي أخرجته'],
    ['منظومة البيقوني', 'ومعها مصطلحات الحديث'],
    ['الأذكار', 'من كتاب النووي'],
    ['الحديث حوارًا', 'لكل متكلم لونه، والنص كما هو في كتابه'],
  ],
  people: [
    ['صفحات الأعلام', 'أسماؤهم وألقابهم ومناقبهم، والآيات فيهم'],
    ['النسب وشبكة الصلات', 'كيف يلتقي اثنان في النسب أو المصاهرة'],
    ['حياتهم معًا', 'سنوات أكثر من شخص جنبًا إلى جنب'],
    ['قصص السيرة', 'بابًا بعد باب'],
    ['الغزوات والمعارك', 'في مواضعها على الخريطة'],
  ],
  scenes: [
    ['القرآن', 'آيات تُقرأ مع رسم معناها'],
    ['الحديث والسيرة', 'أحاديث وقصص بلفظها في كتبها'],
    ['الأعلام', 'مواقف من حياتهم'],
    ['الأنبياء', 'قصصهم من القرآن'],
  ],
  quizzes: [
    ['أربعة علوم', 'القرآن، واللغة العربية، والحديث، والسيرة والتاريخ'],
    ['اختبار فردي', 'تختار عدد الأسئلة وتجيب وحدك'],
    ['اختبار جماعي', 'تلعب مع أصحابك برقم تشاركهم إياه'],
    ['عادت إليك', 'أسئلة أخطأتها، حان وقت مراجعتها'],
  ],
  tools: [
    ['القبلة والصلاة', 'اتجاه القبلة ومواقيت الصلاة'],
    ['المكتبة', 'كتب التفسير واللغة والحديث والتراجم'],
    ['مدونتي', 'ما حفظته وما نسيته وما كتبته'],
  ],
};

const STYLE = `
@font-face { font-family: 'Aref Ruqaa'; font-weight: 700; src: url(/aref-ruqaa-bold.woff2) format('woff2'); font-display: swap; }
.line { font: 700 clamp(2.4rem, 10.6vw, 3.4rem)/1.5 'Aref Ruqaa', Amiri, serif; }
.line span { display: block; }
.line i { margin-inline-end: -0.14em; font-style: normal; }
.hero { display: grid; gap: 2.5rem; padding-top: 0.5rem; overflow: hidden; }
.hero > :not(.stories) { padding-inline: 1.25rem; }
.stories { position: relative; }
.drift { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.6rem; height: min(34rem, 120vw); padding-inline: 0.6rem; overflow: hidden; mask-image: linear-gradient(transparent, #000 1.5rem calc(100% - 3rem), transparent); }
.drift > div { align-self: start; transform: translateY(calc(-25% + 2.5rem)); animation: drift 70s linear 5s infinite; }
.drift > div:nth-child(even) { animation-direction: reverse; animation-duration: 85s; }
.drift > div:nth-child(n + 4) { display: none; }
.drift img { display: block; width: 100%; height: auto; margin-bottom: 0.6rem; border-radius: 0.6rem; }
@keyframes drift { from { transform: translateY(calc(-25% + 2.5rem)); } to { transform: translateY(calc(-50% + 2.5rem)); } }
.pause { position: relative; display: grid; place-items: center; width: 6rem; margin: 0.75rem auto 0; min-height: 2.75rem; padding-inline: 1rem; border: 1px solid #fcfbf84d; border-radius: 999px; background: var(--paper); font-size: 1.2rem; line-height: 1.5; cursor: pointer; }
.pause input { position: absolute; opacity: 0; }
.pause:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 3px; }
.pause::after { content: 'إيقاف'; }
.pause:has(:checked)::after { content: 'تحريك'; }
.stories:has(:checked) .drift > div { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .drift > div { animation: none; } .pause { display: none; } }
.slogan { margin-top: 0.25rem; color: var(--soft); font-size: clamp(1.4rem, 5.6vw, 1.7rem); line-height: 1.6; }
.stores { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; max-width: 24rem; margin: 1.75rem 0 0; padding: 0; list-style: none; }
.stores li { display: grid; place-items: center; padding: 0.55rem 0.5rem 0.7rem; border: 1px solid #fcfbf84d; border-radius: 0.9rem; background: #1f262a; font-size: 1.35rem; font-weight: 700; line-height: 1.5; }
.stores b { font: 600 1.3rem/1.2 system-ui, sans-serif; letter-spacing: -0.01em; }
.device { display: block; width: min(100%, 24rem); margin-inline: auto; height: auto; border: 6px solid #30363a; border-bottom: 0; border-radius: 3rem 3rem 0 0; }
.part { padding-block: 5rem; }
h2 { font-size: clamp(3.25rem, 9vw, 6rem); line-height: 1.6; }
h2 + p { max-width: 36rem; color: var(--soft); font-size: clamp(1.4rem, 2.4vw, 1.75rem); line-height: 1.75; text-wrap: balance; }
.has { display: grid; gap: 1.1rem; max-width: 36rem; margin: 2rem 0 0; padding: 0; list-style: none; color: var(--soft); font-size: 1.3rem; line-height: 1.6; }
.has b { display: block; color: var(--ink); font-size: 1.45rem; }
.show { display: block; width: 100%; height: auto; }
.cite { margin-top: 1rem; color: var(--soft); font-size: 1.3rem; }
.ayat .show { margin-top: 2rem; border-radius: 1rem; }
.talk { background: #14101d; }
.talk .show { margin-top: 2rem; }
.people { background: #160f1b; }
.who { padding: 5rem 1.25rem 3rem; }
.who .show { margin-top: 2rem; }
.wall { margin-top: 2.5rem; background: #030407; }
.posters { display: grid; grid-template-columns: 1fr 1fr; gap: 3px; }
.posters img { display: block; width: 100%; height: auto; }
.open { padding: 3.5rem 1.25rem 0; }
.open p { margin-bottom: 2rem; font-size: clamp(1.5rem, 2.4vw, 2rem); line-height: 1.7; }
.open .cite { margin-top: 0.25rem; }
.open span { display: block; color: var(--soft); font-size: 1.3rem; }
fieldset { margin: 3rem 0 0; padding: 0; border: 0; }
legend span { display: block; color: var(--soft); font-size: 1.4rem; font-weight: 400; }
legend { padding: 0; font-size: clamp(2rem, 6.4vw, 4.5rem); font-weight: 700; line-height: 1.6; text-wrap: balance; }
.choices { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; margin-top: 2rem; }
.choices label { display: grid; place-content: center; justify-items: center; min-height: 11rem; border: 1px solid #fcfbf84d; border-radius: 1.75rem; color: var(--soft); font-size: 1.4rem; line-height: 1.5; cursor: pointer; }
.choices b { color: var(--ink); font-size: clamp(4.5rem, 9vw, 7rem); line-height: 1.2; }
.choices label:hover { border-color: var(--ink); }
.choices input { position: absolute; opacity: 0; }
.choices label:has(:focus-visible) { outline: 3px solid var(--accent); outline-offset: 3px; }
.choices:has(:checked) label { color: var(--ink); }
.choices:has(:checked) .right { border-color: #b1c59f; background: #4c6046; }
.choices .wrong:has(:checked) { border-color: #e2a49b; background: #6b3230; }
.answer { visibility: hidden; margin-top: 1.5rem; font-size: 1.6rem; }
.answer span { display: block; color: var(--soft); font-size: 1.3rem; }
.choices:has(:checked) + .answer { visibility: visible; }
.end { padding-block: 6rem; border-top: 1px solid var(--edge); }
@media (min-width: 64rem) {
  .hero { grid-template: auto 1fr / calc(max(1.25rem, 50vw - 38.75rem) + 24rem) 1fr; gap: 2rem 2.5rem; height: calc(100vh - 5rem); min-height: 34rem; max-height: 72rem; padding-top: 0; }
  .hero > :not(.stories) { padding-inline: max(1.25rem, calc(50vw - 38.75rem)) 0; }
  .hero .app { min-height: 0; }
  .hero .device { width: min(100%, 24rem); margin-inline: 0; }
  .hero > :first-child { padding-top: 1rem; }
  .stories { grid-area: 1 / 2 / 3 / 3; min-height: 0; }
  .pause { position: absolute; bottom: 1rem; left: 1rem; }
  .drift { height: 100%; grid-template-columns: repeat(5, 1fr); gap: 0.75rem; padding-inline: 0 0.75rem; }
  .drift > div:nth-child(n + 4) { display: block; }
  .drift .narrow { display: none; }
  .drift img { margin-bottom: 0.75rem; }
  .part { padding-block: 7rem; }
  .across .has { grid-auto-flow: column; grid-auto-columns: 1fr; gap: 2rem; max-width: none; }
  .ayat .wide, .talk .wide { display: grid; grid-template-columns: minmax(17rem, 1fr) minmax(0, 46rem); gap: 4rem; }
  .ayat .show, .talk .show { margin-top: 0; }
  .talk .wide { grid-template-columns: minmax(17rem, 1fr) minmax(0, 42rem); }
  .people { display: grid; grid-template-columns: 1fr 1fr; }
  .who { padding: 6rem max(1.25rem, calc(50vw - 38.75rem)) 4rem 3rem; }
  .people > .show { height: 100%; object-fit: cover; }
  .wall { display: grid; grid-template-columns: 1fr 1fr; }
  .open { display: grid; grid-template-columns: minmax(9rem, 1fr) minmax(0, 23rem); gap: 2.5rem; align-items: center; height: 62.5vw; padding: 4rem 3rem 0 max(1.25rem, calc(50vw - 38.75rem)); overflow: hidden; }
  .open .device { align-self: start; width: 100%; }
  .choices { grid-template-columns: repeat(4, 1fr); gap: 1rem; }
  .choices label { min-height: 15rem; }
}
`;

const has = (part: keyof typeof HAS) => `<ul class="has">${HAS[part].map(([name, what]) => `<li><b>${name}</b>${what}</li>`).join('')}</ul>`;

const line = HEADLINE.map(part => `<span>${part.replace(/^و/, '<i>و</i>')}</span>`).join(' ');

const stores = `<ul class="stores">${['App Store', 'Google Play'].map(store => `<li>قريبًا على<b dir="ltr">${store}</b></li>`).join('')}</ul>`;

const shown = (file: string, alt: string, width: number, height: number, look = 'show') =>
  `<img class="${look}" src="/${file}.webp" width="${width}" height="${height}" alt="${alt}"${file === 'home' ? '' : ' loading="lazy"'}>`;

const column = (stories: Story[]) => `<div>${[1, 0, 2, 3].map(copy => stories.map(({ file, name, narrow }, place) =>
  `<img${narrow ? ' class="narrow"' : ''} src="/story-${file}.webp" width="480" height="853" alt="${copy ? '' : name}"${copy || place ? ' loading="lazy"' : ''}>`).join('')).join('')}</div>`;

export const homePage = () => sitePage({
  path: '/',
  title: `${WORDMARK}: ${DESCRIPTION}`,
  description: DESCRIPTION,
  style: STYLE,
  body: `<div class="hero"><div><h1 class="line">${line}</h1><p class="slogan">${SLOGAN}</p>${stores}</div>
<div class="stories"><div class="drift">${WALL.map(column).join('')}</div><label class="pause"><input type="checkbox" aria-label="إيقاف حركة القصص"></label></div>
<div class="app">${shown('home', 'الصفحة الرئيسية في نمّق: القرآن والحديث والتراجم والمشاهد والاختبارات والأدوات', 1080, 2347, 'device')}</div></div>
<section class="part ayat"><div class="wide"><header><h2>القرآن</h2><p>تقرأ وتحفظ وتراجع، وتفهم الآية من كتب التفسير واللغة.</p>${has('quran')}</header>
<div>${shown('ayat', '«إن المتقين في جنات» في الحجر ٤٥ والذاريات ١٥ والطور ١٧ والقمر ٥٤، وما اتفق من لفظها ملوّن', 1218, 1455)}<p class="cite">من متشابهات القرآن: أربعة مواضع، وما اتفق من لفظها ملوّن</p></div></div></section>
<section class="part talk"><div class="wide"><header><h2>الحديث</h2><p>تقرأ الأحاديث في كتبها، وتبدأ في علم المصطلح.</p>${has('hadith')}</header>
<div>${shown('talk', 'أول حديث جبريل، وكلام كل متكلم في إطار بلونه', 1320, 1625)}<p class="cite">الحديث حوارًا: من حديث جبريل، صحيح مسلم ٨</p></div></div></section>
<section class="people"><div class="who"><h2>التراجم</h2><p>تعرف الصحابة ومن حولهم: من هم، وما بينهم، وأين كانوا.</p>${has('people')}
${shown('ties', 'صلة رسول الله ﷺ بأبي بكر وعمر من جهة عائشة وحفصة', 1320, 900)}</div>
${shown('map', 'خريطة الغزوات والمعارك من مكة إلى الشام والعراق', 1160, 1450)}</section>
<section class="part scenes across"><div class="wide"><h2>المشاهد</h2><p>تقرأ النص كما هو، ومعه رسوم تصوّر معناه.</p>${has('scenes')}</div>
<div class="wall"><div class="posters">${POSTERS.map(({ file, name }) => shown(`poster-${file}`, name, 1080, 1355)).join('')}</div>
<div class="open"><p>تقرأ القصة صفحة صفحة، وترى الموضع الذي بلغته.<span>صحيح البخاري ٤٠٣٩</span></p>${shown('scene', 'صفحة من قصة عبد الله بن عتيك: نص الحديث فوق رسم الحصن عند الغروب', 1080, 2347, 'device')}</div></div></section>
<section class="part wide across"><h2>الاختبارات</h2><p>تختبر نفسك وحدك أو مع أصحابك.</p>${has('quizzes')}
<fieldset><legend><span>سؤال من التطبيق، أجب عنه</span>${QUESTION.ask}</legend><div class="choices">${QUESTION.years.map(year => `<label class="${year === QUESTION.answer ? 'right' : 'wrong'}"><input type="radio" name="year">السنة<b>${year}</b>للهجرة</label>`).join('')}</div><p class="answer">الجواب: السنة ${QUESTION.answer} للهجرة<span>${QUESTION.source}</span></p></fieldset></section>
<section class="part across"><div class="wide"><h2>الأدوات</h2><p>ما تحتاجه كل يوم، وما تعود إليه.</p>${has('tools')}</div></section>
<section class="end wide"><p class="line">${line}</p>${stores}</section>`,
});
