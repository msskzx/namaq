import { PRIVACY, PRIVACY_TITLE, PRIVACY_UPDATED } from '../../shared/privacy';
import type { Bi } from '../../shared/sources';
import { escape, sitePage } from './sitePage';

type Language = keyof Bi;

const OTHER = { ar: { to: 'en', label: 'Read in English' }, en: { to: 'ar', label: 'اقرأها بالعربية' } } as const;
const CONTENTS: Bi = { ar: 'المحتويات', en: 'Contents' };

const STYLE = `
article { padding-block: 2.5rem 6rem; }
main:has(#en:target, #en :target) #ar, #en:not(:target, :has(:target)) { display: none; }
.meta { display: flex; flex-wrap: wrap; gap: 0.25rem 2rem; margin-top: 0.75rem; color: var(--soft); }
.short { max-width: 56rem; margin-top: 3rem; }
.short h2, .contents h2 { color: var(--soft); font-size: 1.35rem; font-weight: 400; }
.short p { font-size: clamp(1.5rem, 2.6vw, 2.1rem); line-height: 1.8; }
.body { display: grid; gap: 3rem; margin-top: 3.5rem; padding-top: 3rem; border-top: 1px solid var(--edge); }
.contents a { display: flex; align-items: center; min-height: 2.75rem; text-decoration: none; }
.contents a:hover { text-decoration: underline; }
.details { max-width: 46rem; font-size: 1.4rem; }
.details section { scroll-margin-top: 2rem; }
.details section + section { margin-top: 3.5rem; }
.details h2 { margin-bottom: 0.5rem; font-size: 1.9rem; line-height: 1.5; }
.details ul { margin-top: 1rem; padding-inline-start: 1.25rem; }
.details li { margin-top: 0.75rem; }
.details li::marker { color: var(--soft); }
#en, #en .details { font-size: 1.15rem; line-height: 1.7; }
#en h1 { font-size: clamp(2rem, 5vw, 3.25rem); line-height: 1.25; }
#en .short p { font-size: clamp(1.25rem, 2vw, 1.6rem); line-height: 1.6; }
#en .details h2 { font-size: 1.5rem; }
@media (min-width: 64rem) {
  .body { grid-template-columns: 17rem 1fr; gap: 4rem; }
  .contents { position: sticky; top: 2rem; align-self: start; }
}
`;

const article = (language: Language) => {
  const [short, ...rest] = PRIVACY;
  const { to, label } = OTHER[language];
  const id = (index: number) => `${language}-${index + 1}`;
  return `<article class="wide" id="${language}" lang="${language}" dir="${language === 'ar' ? 'rtl' : 'ltr'}">
<h1>${escape(PRIVACY_TITLE[language])}</h1>
<p class="meta"><span>${escape(PRIVACY_UPDATED[language])}</span><a href="#${to}" lang="${to}">${label}</a></p>
<section class="short"><h2>${escape(short.title[language])}</h2><p>${escape(short.body[language])}</p></section>
<div class="body"><nav class="contents"><h2>${CONTENTS[language]}</h2>${rest.map(({ title }, index) => `<a href="#${id(index)}">${escape(title[language])}</a>`).join('')}</nav>
<div class="details">${rest.map(({ title, body, points, link }, index) => `<section id="${id(index)}">
<h2>${escape(title[language])}</h2>
<p>${escape(body[language])}</p>${points ? `
<ul>${points.map(point => `<li>${escape(point[language])}</li>`).join('')}</ul>` : ''}${link ? `
<p><a href="${escape(link.url)}">${escape(link.label[language])}</a></p>` : ''}
</section>`).join('\n')}</div></div>
</article>`;
};

export const privacyPage = () => sitePage({
  path: '/privacy',
  title: PRIVACY_TITLE.ar,
  description: PRIVACY_TITLE.ar,
  style: STYLE,
  body: `${article('ar')}
${article('en')}`,
});
