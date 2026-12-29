import { WORDMARK } from '../../shared/brand';
import { sitePage } from './sitePage';

const HEADLINE = ['تدبّر القرآن،', 'وتعلّم الحديث والتراجم'];
const DESCRIPTION = HEADLINE.join(' ');

type Section = { id: string; title: string; focus: string; line: string; text: string; screens: { file: string; shows: string }[] };

const SECTIONS: Section[] = [
  {
    id: 'quran', title: 'القرآن', focus: '62% 74%',
    line: 'الآية وما يشبهها، بعضها تحت بعض',
    text: 'افتح المتشابهات لترى المواضع المتشابهة معًا، وكلماتها المشتركة مظلَّلة.',
    screens: [{ file: 'mutashabihat', shows: 'المتشابهات' }, { file: 'quran', shows: 'أبواب القرآن' }],
  },
  {
    id: 'hadith', title: 'الحديث', focus: '50% 62%',
    line: 'الحديث حوارًا كما جرى',
    text: 'لكل متكلم في الحديث لونه، والنص كما هو في كتابه.',
    screens: [{ file: 'dialogue', shows: 'حديث جبريل حوارًا' }, { file: 'hadith', shows: 'كتب الحديث' }],
  },
  {
    id: 'tarajim', title: 'التراجم', focus: '50% 60%',
    line: 'الأشخاص، وما بينهم، وأين كانوا',
    text: 'شبكة الصلات تعرض ما بينهم من نسب ومصاهرة، والخريطة تعرض الغزوات والمعارك سنة بعد سنة.',
    screens: [{ file: 'ties', shows: 'شبكة الصلات' }, { file: 'map', shows: 'خريطة الغزوات' }],
  },
  {
    id: 'scenes', title: 'المشاهد', focus: '31% 60%',
    line: 'القصة مرسومة، بلفظ الحديث',
    text: 'عبد الله بن عتيك في حصن أبي رافع، بلفظ البخاري.',
    screens: [{ file: 'castle', shows: 'قصة حصن أبي رافع' }, { file: 'scenes', shows: 'قائمة المشاهد' }],
  },
  {
    id: 'quizzes', title: 'الاختبارات', focus: '45% 60%',
    line: 'راجع ما تعلمته',
    text: 'اختبر نفسك وحدك أو مع غيرك، وتأتيك الأسئلة في الرئيسية وأنت تقرأ.',
    screens: [{ file: 'quizzes', shows: 'الاختبارات' }, { file: 'feed', shows: 'سؤال في الرئيسية' }],
  },
];

const STYLE = `
h1 span { display: inline-block; }
html { scroll-behavior: smooth; }
.hero { padding-block: 1.5rem 2rem; text-align: center; }
.soon { display: inline-block; margin-top: 1rem; padding: 0.35rem 1.75rem; border-radius: 999px; background: var(--ink); color: var(--paper); font-weight: 700; }
.doors { display: grid; gap: 4px; }
main .doors a { position: relative; display: flex; align-items: flex-end; min-height: 7.5rem; padding: 0.25rem 1.25rem; overflow: hidden; color: var(--ink); font-size: 2rem; font-weight: 700; line-height: 1.5; }
.doors a::before { content: ''; position: absolute; inset: 0; background: var(--art) var(--focus) / cover; transition: transform 0.4s; }
.doors a:first-child::before { background-position: 60% 66%; }
.doors a:hover::before { transform: scale(1.04); }
.doors a::after { content: ''; position: absolute; inset: 0; background: linear-gradient(270deg, #0b0a12cc, #0b0a1200 60%); }
.doors span { position: relative; z-index: 1; }
.part { scroll-margin-top: 0; }
.art { position: relative; display: flex; gap: 1.5rem; height: 34rem; padding: 3rem calc(50% - 8.5rem) 0; overflow: auto hidden; scroll-snap-type: x mandatory; scrollbar-width: none; background: var(--art) var(--focus) / cover; }
.phone { display: block; flex: none; align-self: start; scroll-snap-align: center; width: 17rem; height: auto; border: 5px solid #30363a; border-radius: 34px; box-shadow: 0 1.5rem 4rem #000a; }
.words { padding: 2rem 1.25rem 4rem; }
.words h2 { color: var(--soft); font-size: 1.5rem; }
.line { text-wrap: balance; font-size: clamp(2rem, 4vw, 3.25rem); font-weight: 700; line-height: 1.45; }
.words p + p { max-width: 30rem; margin-top: 0.75rem; font-size: 1.4rem; }
.end { padding-block: 4rem 0; text-align: center; }
.end .crop { height: 24rem; margin-top: 2.5rem; overflow: hidden; }
.end .phone { margin: 0 auto; box-shadow: none; }
@media (min-width: 64rem) {
  .hero { padding-block: 2rem 2.5rem; }
  .doors { grid-template-columns: repeat(5, 1fr); }
  main .doors a { min-height: max(26rem, calc(100vh - 21rem)); justify-content: center; padding-bottom: 1.5rem; font-size: 2.5rem; }
  .doors a:first-child::before { background-position: var(--focus); }
  .doors a::after { background: linear-gradient(#0b0a1200 60%, #0b0a12cc); }
  .part { display: grid; grid-template-columns: 1.25fr 1fr; align-items: center; margin-top: 4px; }
  .part:nth-child(odd) .art { order: 2; }
  .part:nth-child(odd) { grid-template-columns: 1fr 1.25fr; }
  .art { height: 48rem; padding: 0; overflow: hidden; }
  .art .phone { position: absolute; top: 5rem; inset-inline-start: calc(50% - 19rem); width: 20rem; }
  .art .phone + .phone { top: 11rem; inset-inline-start: calc(50% + 2.5rem); width: 17rem; }
  .words { padding: 2rem 5vw; }
}
@media (prefers-reduced-motion: reduce) { .doors a::before { transition: none; } }
`;

const soon = '<p class="soon">قريبًا على App Store، مجانًا</p>';
const art = ({ id, focus }: Section) => `style="--art: url(/art-${id}.webp); --focus: ${focus}"`;
const phone = (file: string, shows: string) => `<img class="phone" src="/${file}.webp" width="720" height="1564" alt="صورة من التطبيق: ${shows}" loading="lazy">`;

export const homePage = () => sitePage({
  path: '/',
  title: `${WORDMARK}: ${DESCRIPTION}`,
  description: DESCRIPTION,
  style: STYLE,
  body: `<div class="hero wide"><h1>${HEADLINE.map(part => `<span>${part}</span>`).join(' ')}</h1>${soon}</div>
<nav class="doors" aria-label="أقسام التطبيق">${SECTIONS.map(section => `<a href="#${section.id}" ${art(section)}><span>${section.title}</span></a>`).join('')}</nav>
<div>${SECTIONS.map(section => `<section class="part" id="${section.id}">
<div class="art" tabindex="0" aria-label="صور من ${section.title}" ${art(section)}>${section.screens.map(({ file, shows }) => phone(file, shows)).join('')}</div>
<div class="words"><h2>${section.title}</h2><p class="line">${section.line}</p><p class="soft">${section.text}</p></div>
</section>`).join('\n')}</div>
<section class="end wide"><p class="line">كلها في تطبيق واحد</p>${soon}<div class="crop">${phone('home', 'الرئيسية')}</div></section>`,
});
