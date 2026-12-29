import { WORDMARK } from '../../shared/brand';
import { sitePage } from './sitePage';

const HEADLINE = ['تدبّر القرآن،', 'وتعلّم الحديث والتراجم'];
const DESCRIPTION = HEADLINE.join(' ');

type Screen = { file: string; title: string; text?: string; focus?: string };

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
  { file: 'dialogue', focus: '30%', title: 'حوار الحديث', text: 'لكل متكلم في الحديث لونه، والنص كما هو في كتابه.' },
  { file: 'map', focus: '58%', title: 'الخريطة', text: 'الغزوات والمعارك في مواضعها، سنة بعد سنة.' },
  { file: 'ties', focus: '35%', title: 'شبكة الصلات', text: 'اختر أشخاصًا وانظر ما بينهم من نسب ومصاهرة.' },
  { file: 'castle', focus: '88%', title: 'القصة المرسومة', text: 'عبد الله بن عتيك في حصن أبي رافع، بلفظ البخاري.' },
  { file: 'feed', focus: '100%', title: 'مرّر واقرأ', text: 'في الرئيسية سؤال، ثم آيات متشابهة، وتحتها المزيد.' },
];

const STYLE = `
.hero { padding-block: 3rem 3.5rem; text-align: center; }
.soon { display: inline-block; margin-top: 1.5rem; padding: 0.4rem 1.75rem; border-radius: 999px; background: var(--fill); }
.shot { display: block; width: 100%; height: auto; border: 1px solid var(--edge); border-radius: 24px; }
.screens { display: flex; gap: 1rem; margin: 0; padding: 0 1.25rem 1rem; list-style: none; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding: 1.25rem; text-align: center; }
.screens li { flex: 0 0 min(66%, 16rem); scroll-snap-align: start; }
.screens h3 { margin-top: 0.75rem; }
.features { padding-block: 4rem 5rem; }
.features h2 { margin-bottom: 1.5rem; font-size: clamp(2rem, 5vw, 2.75rem); }
.cards { display: grid; gap: 1.25rem; margin: 0; padding: 0; list-style: none; }
.cards li { padding: 1.75rem; border: 1px solid var(--edge); border-radius: 28px; background: var(--card); }
.cards h3 { font-size: 1.75rem; }
.cards p { min-height: 4.5rem; line-height: 1.8; }
.cards .shot { aspect-ratio: 1 / 1.3; margin-top: 1rem; object-fit: cover; border-radius: 18px; }
@media (min-width: 40rem) { .cards { grid-template-columns: 1fr 1fr; } }
@media (min-width: 64rem) {
  .hero { padding-block: 4rem; }
  .screens { max-width: 92rem; margin-inline: auto; overflow: visible; }
  .screens li { flex: 1 1 0; }
  .screens li:nth-child(even) { margin-top: 2.5rem; }
  .cards { grid-template-columns: repeat(3, 1fr); }
}
`;

const shot = ({ file, title, focus }: Screen, lazy = false) => `<img class="shot" src="/${file}.webp" width="720" height="1564" alt="صورة من التطبيق: ${title}"${focus ? ` style="object-position: 0 ${focus}"` : ''}${lazy ? ' loading="lazy"' : ''}>`;

export const homePage = () => sitePage({
  path: '/',
  title: `${WORDMARK}: ${DESCRIPTION}`,
  description: DESCRIPTION,
  style: STYLE,
  body: `<div class="hero wide">
<h1>${HEADLINE.join('<br>')}</h1>
<p class="soon">قريبًا على App Store، مجانًا</p>
</div>
<ul class="screens" tabindex="0" aria-label="أقسام التطبيق">
${SECTIONS.map(screen => `<li>${shot(screen)}<h3>${screen.title}</h3></li>`).join('\n')}
</ul>
<section class="features wide"><h2>من داخل التطبيق</h2><ul class="cards">
${FEATURES.map(screen => `<li><h3>${screen.title}</h3><p class="soft">${screen.text}</p>${shot(screen, true)}</li>`).join('\n')}
</ul></section>`,
});
