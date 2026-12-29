import { SLOGAN, WORDMARK } from '../../shared/brand';
import { nib, sitePage } from './sitePage';

const DESCRIPTION = 'تدبّر القرآن، وتعلّم الحديث والتراجم';

type Screen = { file: string; title: string; text?: string };

const SECTIONS: Screen[] = [
  { file: 'home', title: 'الرئيسية' },
  { file: 'quran', title: 'القرآن' },
  { file: 'hadith', title: 'الحديث' },
  { file: 'tarajim', title: 'التراجم' },
  { file: 'scenes', title: 'المشاهد' },
  { file: 'quizzes', title: 'الاختبارات' },
];

const FEATURES: Screen[] = [
  { file: 'mutashabihat', title: 'المتشابهات', text: 'المواضع المتشابهة بعضها تحت بعض، وكلماتها المشتركة مظلَّلة.' },
  { file: 'dialogue', title: 'حوار الحديث', text: 'لكل متكلم في الحديث لونه، والنص كما هو في كتابه.' },
  { file: 'map', title: 'الخريطة', text: 'الغزوات والمعارك في مواضعها، سنة بعد سنة.' },
  { file: 'ties', title: 'شبكة الصلات', text: 'اختر أشخاصًا وانظر ما بينهم من نسب ومصاهرة.' },
  { file: 'castle', title: 'القصة المرسومة', text: 'عبد الله بن عتيك في حصن أبي رافع، بلفظ البخاري.' },
  { file: 'feed', title: 'مرّر واقرأ', text: 'في الرئيسية قصة، ثم سؤال، ثم آيات متشابهة.' },
];

const STYLE = `
.hero { position: relative; overflow: hidden; padding: 4.5rem 1.25rem 12rem; text-align: center; }
.hero > :not(.sea) { position: relative; }
.sea { position: absolute; inset: 0; width: 100%; height: 100%; }
.hero .nib { width: 7rem; height: 7rem; }
.hero h1 { font-size: 4rem; }
.line { margin-top: 1.5rem; font-size: 1.75rem; line-height: 1.6; }
.soon { display: inline-block; margin-top: 1.25rem; padding: 0.35rem 1.5rem; border: 1px solid var(--line); border-radius: 14px; }
.screens { display: flex; gap: 1.25rem; margin: 0; padding: 0 1.25rem 1rem; list-style: none; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding: 1.25rem; }
.screens li { flex: 0 0 min(72%, 17rem); scroll-snap-align: start; }
.screens img { display: block; width: 100%; height: auto; margin-bottom: 0.75rem; border-radius: 22px; border: 1px solid #f6f3ea33; background: #15191b; }
.screens p { font-size: 1.1rem; line-height: 1.75; }
.sections { position: relative; margin-top: -7rem; text-align: center; }
.features { padding-top: 3.5rem; }
.features h2 { margin-bottom: 1.25rem; padding: 0 1.25rem; text-align: center; }
@media (min-width: 64rem) {
  .screens { max-width: 84rem; margin-inline: auto; overflow: visible; }
  .screens li { flex: 1 1 0; }
  .features .screens { max-width: 64rem; flex-wrap: wrap; gap: 3rem 3.5rem; }
  .features .screens li { flex: 0 0 calc((100% - 7rem) / 3); }
}
`;

const SEA = `<svg class="sea" viewBox="0 0 1440 800" preserveAspectRatio="none" aria-hidden="true">
<path fill="#123445" d="M0 330Q240 250 480 330T960 330T1440 330V800H0Z"/>
<path fill="#183f54" d="M-120 450Q90 518 300 450T720 450T1140 450T1560 450V800H-120Z"/>
<path fill="#1d5069" d="M0 590Q240 518 480 590T960 590T1440 590V800H0Z"/>
<path fill="#19465d" d="M-120 690Q90 746 300 690T720 690T1140 690T1560 690V800H-120Z"/>
<path fill="#153c50" d="M0 765Q240 725 480 765T960 765T1440 765V800H0Z"/>
</svg>`;

const strip = (screens: Screen[], label: string, lazy = false) => `<ul class="screens" tabindex="0" aria-label="${label}">
${screens.map(({ file, title, text }) => `<li><img src="/${file}.webp" width="720" height="1564" alt="صورة من التطبيق: ${title}"${lazy ? ' loading="lazy"' : ''}><h3>${title}</h3>${text ? `<p class="soft">${text}</p>` : ''}</li>`).join('\n')}
</ul>`;

export const homePage = () => sitePage({
  path: '/',
  title: `${WORDMARK}: ${DESCRIPTION}`,
  description: DESCRIPTION,
  style: STYLE,
  top: `<header class="hero">
${SEA}
${nib}
<h1>${WORDMARK}</h1>
<p class="soft">${SLOGAN}</p>
<p class="line">${DESCRIPTION}</p>
<p class="soon">قريبًا على App Store، مجانًا</p>
</header>`,
  body: `<div class="sections">${strip(SECTIONS, 'أقسام التطبيق')}</div>
<section class="features"><h2>من داخل التطبيق</h2>${strip(FEATURES, 'أهم ما تتفاعل معه', true)}</section>`,
});
