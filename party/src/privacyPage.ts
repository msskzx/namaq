import { PRIVACY, PRIVACY_TITLE, PRIVACY_UPDATED } from '../../shared/privacy';
import type { Bi } from '../../shared/sources';
import { escape, sitePage } from './sitePage';

type Language = keyof Bi;

const article = (language: Language) => `<article id="${language}" lang="${language}" dir="${language === 'ar' ? 'rtl' : 'ltr'}">
<h1>${escape(PRIVACY_TITLE[language])}</h1>
<p>${escape(PRIVACY_UPDATED[language])}</p>
${PRIVACY.map(({ title, body, points, link }) => `<section>
<h2>${escape(title[language])}</h2>
<p>${escape(body[language])}</p>${points ? `
<ul>${points.map(point => `<li>${escape(point[language])}</li>`).join('')}</ul>` : ''}${link ? `
<p><a href="${escape(link.url)}">${escape(link.label[language])}</a></p>` : ''}
</section>`).join('\n')}
</article>`;

export const privacyPage = () => sitePage({
  path: '/privacy',
  title: PRIVACY_TITLE.ar,
  description: PRIVACY_TITLE.ar,
  body: `<div class="text">
<p lang="en" dir="ltr"><a href="#en">English</a></p>
${article('ar')}
${article('en')}
</div>`,
});
