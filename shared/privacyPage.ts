import type { Bi } from './sources';
import { PRIVACY, PRIVACY_TITLE, PRIVACY_UPDATED } from './privacy';

type Language = keyof Bi;

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const STYLE = `
:root { color-scheme: light dark; --paper: #f8f6f0; --ink: #1c2226; --muted: #566067; --line: #d8d3c6; }
@media (prefers-color-scheme: dark) { :root { --paper: #15191b; --ink: #ece8de; --muted: #a9b0b4; --line: #353c40; } }
body { margin: 0; background: var(--paper); color: var(--ink); font: 18px/1.8 system-ui, sans-serif; }
main { max-width: 42rem; margin: 0 auto; padding: 2rem 1.25rem 4rem; }
article + article { margin-top: 3rem; padding-top: 3rem; border-top: 1px solid var(--line); }
h1 { font-size: 1.6rem; line-height: 1.4; margin: 0; }
h2 { font-size: 1.2rem; margin: 2rem 0 0.25rem; }
p { margin: 0.25rem 0; }
li { margin: 0.5rem 0; }
.muted { color: var(--muted); }
a { color: inherit; }
`;

const article = (language: Language) => `<article id="${language}" lang="${language}" dir="${language === 'ar' ? 'rtl' : 'ltr'}">
<h1>${escape(PRIVACY_TITLE[language])}</h1>
<p class="muted">${escape(PRIVACY_UPDATED[language])}</p>
${PRIVACY.map(({ title, body, points }) => `<section>
<h2>${escape(title[language])}</h2>
<p>${escape(body[language])}</p>${points ? `
<ul>${points.map(point => `<li>${escape(point[language])}</li>`).join('')}</ul>` : ''}
</section>`).join('\n')}
</article>`;

export const privacyPage = () => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(PRIVACY_TITLE.ar)}</title>
<style>${STYLE}</style>
</head>
<body>
<main>
<p lang="en" dir="ltr"><a href="#en">English</a></p>
${article('ar')}
${article('en')}
</main>
</body>
</html>
`;
