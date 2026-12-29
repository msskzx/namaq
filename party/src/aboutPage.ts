import { WORDMARK } from '../../shared/brand';
import { ABOUT_INTRO } from '../../shared/infoPages';
import { sourceById } from '../../shared/sources';
import { escape, sitePage } from './sitePage';

const REPO = 'https://github.com/msskzx/namaq';

const PEOPLE = [
  { name: 'محمد خطاب', role: 'الفكرة والتطوير والتصميم والبيانات' },
  { name: 'محمد عزب', role: 'البيانات والبحث' },
  { name: 'مريم خطاب', role: 'المشورة في اختيار التصميم' },
];

const BOOKS = ['sahih-bukhari', 'sahih-muslim', 'siyar', 'itqan', 'mufradat-raghib', 'arbain-nawawi'];

/** The word's entry in Ibn Faris's Maqayis al-Lugha, as printed; the app's lexicon carries the same book. */
const MEANING = {
  text: 'النون والميم والقاف أُصَيْلٌ يدلُّ على تحسينِ شيءٍ وتجويده. ونَمَقْتُ الكتاب ونَمَّقْتُه: نقَشتُه وصَوَّرْتُه.',
  source: 'ابن فارس، مقاييس اللغة، ج ٥، ص ٤٨٢',
};

const STYLE = `
.name { padding-block: clamp(3rem, 10vh, 7rem) clamp(4rem, 12vh, 8rem); }
.name h1 { font-size: clamp(8rem, 26vw, 20rem); line-height: 1.35; }
.name p { max-width: 60rem; font-size: clamp(1.8rem, 4.2vw, 3.4rem); line-height: 1.75; }
.name cite { display: block; margin-top: 1.25rem; color: var(--soft); font-size: 1.35rem; font-style: normal; }
.row { display: grid; gap: 1.25rem; padding-block: 3.5rem; border-top: 1px solid var(--edge); }
.row h2 { color: var(--soft); font-size: 1.35rem; font-weight: 400; line-height: 1.8; }
.say { max-width: 52rem; font-size: clamp(1.6rem, 3.2vw, 2.5rem); line-height: 1.8; }
.say + .soft { margin-top: 1rem; font-size: 1.4rem; }
.books, .credits { display: grid; gap: 1.5rem; margin: 0; padding: 0; list-style: none; }
.books strong, .credits strong { display: block; font-size: clamp(1.9rem, 4vw, 2.75rem); line-height: 1.5; }
.books span, .credits span { color: var(--soft); font-size: 1.3rem; }
.credits { gap: 2.5rem; }
.credits + p { margin-top: 3rem; }
.english { max-width: 44rem; font-size: 1.35rem; line-height: 1.65; }
@media (min-width: 64rem) {
  .row { grid-template-columns: 15rem 1fr; padding-block: 5.5rem; }
  .row h2 { padding-top: 0.6rem; }
  .books { grid-template-columns: 1fr 1fr; gap: 2.25rem 3rem; }
}
`;

const book = (id: string) => {
  const { title, author } = sourceById(id)!;
  return `<li><strong>${escape(title.ar)}</strong><span>${escape(author!.ar)}</span></li>`;
};

export const aboutPage = () => sitePage({
  path: '/about',
  title: `عن ${WORDMARK}`,
  description: 'ما هو نمّق، ومن أين ينقل، ومن عمل عليه',
  style: STYLE,
  body: `<div class="wide">
<div class="name"><h1>${WORDMARK}</h1><p>${escape(MEANING.text)}</p><cite>${escape(MEANING.source)}</cite></div>
<section class="row"><h2>ما هو</h2><div><p class="say">${escape(ABOUT_INTRO.ar)}</p><p class="soft">هو مجاني، وليس فيه إعلانات ولا حسابات ولا تتبّع.</p></div></section>
<section class="row"><h2>من الكتب التي فيه</h2><ul class="books">${BOOKS.map(book).join('')}</ul></section>
<section class="row"><h2>من عمل عليه</h2><div><ul class="credits">${PEOPLE.map(({ name, role }) => `<li><span>${role}</span><strong>${name}</strong></li>`).join('')}</ul><p><a href="${REPO}">شيفرة نمّق على GitHub</a></p></div></section>
<section class="row"><h2 lang="en">In English</h2><p class="english" lang="en" dir="ltr">${escape(ABOUT_INTRO.en)}</p></section>
</div>`,
});
