import { ABOUT_INTRO, ABOUT_REFERENCES, NAMAQ_NAME } from '../../shared/infoPages';
import { escape, sitePage } from './sitePage';

const REPO = 'https://github.com/msskzx/namaq';

const PEOPLE = [
  { name: 'محمد خطاب', role: 'الفكرة والتطوير والتصميم والبيانات' },
  { name: 'محمد عزب', role: 'البيانات والبحث' },
];

const { verb, noun } = NAMAQ_NAME.ar;

const REFERENCES = ABOUT_REFERENCES.slice(0, 2);

const STYLE = `
.lead { margin-top: 1rem; font-size: 1.6rem; line-height: 1.8; }
.panels { display: grid; gap: 1.25rem; margin-top: 2.5rem; }
.text .panels section { margin: 0; padding: 1.75rem; border: 1px solid var(--edge); border-radius: 28px; background: var(--card); }
.panels p { margin-top: 0.75rem; }
.credits { padding-block: 1.5rem; text-align: center; }
.credits p { margin-top: 1.5rem; }
.credits strong { display: block; font-size: 1.75rem; line-height: 1.5; }
`;

export const aboutPage = () => sitePage({
  path: '/about',
  title: 'عن نمق',
  description: 'ما هو نمق، ومن أين ينقل، ومن عمل عليه',
  style: STYLE,
  body: `<div class="text">
<h1>عن نمق</h1>
<p class="lead">${escape(ABOUT_INTRO.ar)}</p>
<p class="soft">هو مجاني، وليس فيه إعلانات ولا حسابات ولا تتبّع.</p>
<div class="panels">
<section><h2>من أين ينقل</h2>${REFERENCES.map(({ ar }) => `<p>${escape(ar)}</p>`).join('')}</section>
<section><h2>معنى الاسم</h2><p>${escape(verb.forms[0])}</p><p>${escape(noun.definition)}</p></section>
</div>
<section class="credits"><h2>من عمل عليه</h2>${PEOPLE.map(({ name, role }) => `<p><span class="soft">${role}</span><strong>${name}</strong></p>`).join('')}<p><a href="${REPO}">شيفرة نمق على GitHub</a></p></section>
<section lang="en" dir="ltr"><h2>In English</h2><p>${escape(ABOUT_INTRO.en)}</p></section>
</div>`,
});
