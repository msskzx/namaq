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

const QUESTION = {
  ask: 'في أي سنة كانت غزوة بدر؟',
  years: ['٤', '٢', '٧', '٩'],
  answer: '٢',
  source: 'سير أعلام النبلاء للذهبي، السيرة النبوية ١، ص&nbsp;٣٠١',
};

const STYLE = `
h1 span { display: block; }
.hero { display: grid; gap: 3rem; padding-block: 2.5rem 0; overflow: hidden; }
.hero h1 { font-size: clamp(2.1rem, 8vw, 4rem); line-height: 1.4; }
.slogan { margin-top: 1rem; color: var(--soft); font-size: clamp(1.5rem, 5vw, 2.1rem); line-height: 1.6; }
.soon { margin-top: 1.75rem; font-size: 1.5rem; font-weight: 700; }
.device { display: block; width: min(100%, 24rem); margin-inline: auto; height: auto; border: 6px solid #30363a; border-bottom: 0; border-radius: 3rem 3rem 0 0; }
.part { padding-block: 5rem; }
h2 { font-size: clamp(3.25rem, 9vw, 6rem); line-height: 1.6; }
h2 + p { max-width: 36rem; color: var(--soft); font-size: clamp(1.4rem, 2.4vw, 1.75rem); line-height: 1.75; text-wrap: balance; }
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
.end p:first-child { font-size: clamp(2.25rem, 6vw, 4rem); font-weight: 700; line-height: 1.5; }
@media (min-width: 64rem) {
  .hero { grid-template-columns: 1fr 26rem; align-items: center; gap: 4rem; height: calc(100vh - 5rem); min-height: 34rem; padding-top: 1.5rem; }
  .hero h1 { font-size: min(4.6vw, 4.25rem); }
  .hero .device { align-self: start; width: 26rem; }
  .part { padding-block: 7rem; }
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

const soon = '<p class="soon">قريبًا على App Store وGoogle Play</p>';

/** A picture taken from the app itself, at three times a phone's size. */
const shown = (file: string, alt: string, width: number, height: number, look = 'show') =>
  `<img class="${look}" src="/${file}.webp" width="${width}" height="${height}" alt="${alt}"${file === 'home' ? '' : ' loading="lazy"'}>`;

export const homePage = () => sitePage({
  path: '/',
  title: `${WORDMARK}: ${DESCRIPTION}`,
  description: DESCRIPTION,
  style: STYLE,
  body: `<div class="hero wide"><div><h1>${HEADLINE.map(part => `<span>${part}</span>`).join(' ')}</h1><p class="slogan">${SLOGAN}</p>${soon}</div>
${shown('home', 'الصفحة الرئيسية في نمّق: القرآن والحديث والتراجم والمشاهد والاختبارات والأدوات', 1080, 2347, 'device')}</div>
<section class="part ayat"><div class="wide"><header><h2>القرآن</h2><p>الآيات المتشابهة بعضها تحت بعض، ما اتفق من كلماتها بلون وما اختلف بلون.</p></header>
${shown('ayat', 'آيات متشابهة: الفاتحة ٢، والأنعام ١، والكهف ١، وكلماتها المتفقة والمختلفة ملوّنة', 1219, 1156)}</div></section>
<section class="part talk"><div class="wide"><header><h2>الحديث</h2><p>الحديث حوارًا كما جرى، لكل متكلم لونه، والنص كما هو في كتابه.</p></header>
<div>${shown('talk', 'أول حديث جبريل، وكلام كل متكلم في إطار بلونه', 1320, 1625)}<p class="cite">من حديث جبريل، صحيح مسلم ٨</p></div></div></section>
<section class="people"><div class="who"><h2>التراجم</h2><p>الأشخاص وما بينهم من نسب ومصاهرة، والغزوات والمعارك في مواضعها على الخريطة.</p>
${shown('ties', 'صلة رسول الله ﷺ بأبي بكر وعمر من جهة عائشة وحفصة', 1320, 900)}</div>
${shown('map', 'خريطة الغزوات والمعارك من مكة إلى الشام والعراق', 1160, 1450)}</section>
<section class="part scenes"><div class="wide"><h2>المشاهد</h2><p>قصص وأحاديث بلفظها في كتبها، ومعها رسوم تصوّر معناها.</p></div>
<div class="wall"><div class="posters">${POSTERS.map(({ file, name }) => shown(`poster-${file}`, name, 1080, 1355)).join('')}</div>
<div class="open"><p>تقرأ القصة صفحة صفحة، وترى الموضع الذي بلغته.<span>صحيح البخاري ٤٠٣٩</span></p>${shown('scene', 'صفحة من قصة عبد الله بن عتيك: نص الحديث فوق رسم الحصن عند الغروب', 1080, 2347, 'device')}</div></div></section>
<section class="part wide"><h2>الاختبارات</h2><p>سؤال من التطبيق، أجب عنه.</p>
<fieldset><legend>${QUESTION.ask}</legend><div class="choices">${QUESTION.years.map(year => `<label class="${year === QUESTION.answer ? 'right' : 'wrong'}"><input type="radio" name="year">السنة<b>${year}</b>للهجرة</label>`).join('')}</div><p class="answer">الجواب: السنة ${QUESTION.answer} للهجرة<span>${QUESTION.source}</span></p></fieldset></section>
<section class="end wide"><p>${DESCRIPTION}</p>${soon}</section>`,
});
