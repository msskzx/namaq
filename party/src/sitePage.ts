import { nibSvg } from '../../mobile/src/lib/nibMark';
import { WORDMARK } from '../../shared/brand';
import { CONTACT_EMAIL } from '../../shared/privacy';

const ADDRESS = 'https://namaq.msskzx.workers.dev';

export const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const nib = `<svg class="nib" viewBox="0 0 1024 1024" aria-hidden="true">${nibSvg({ show: '#fff', hide: '#000' }, '#f6f3ea')}</svg>`;

const STYLE = `
@font-face { font-family: Amiri; src: url(/amiri-regular.woff2) format('woff2'); font-display: swap; }
@font-face { font-family: Amiri; font-weight: 700; src: url(/amiri-bold.woff2) format('woff2'); font-display: swap; }
:root { color-scheme: dark; --deep: #0d2633; --sea: #153c50; --ink: #f6f3ea; --soft: #c9d8de; --line: #4f8fac; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--deep); color: var(--ink); font: 1.25rem/1.9 Amiri, serif; }
a { color: inherit; text-underline-offset: 0.3em; }
h1, h2, h3, p { margin: 0; }
h1 { font-size: 2.25rem; line-height: 1.5; }
h2 { font-size: 1.6rem; line-height: 1.6; }
h3 { font-size: 1.35rem; line-height: 1.6; }
main { background: var(--sea); padding-bottom: 4rem; }
.soft { color: var(--soft); }
.text { max-width: 42rem; margin: 0 auto; padding: 2.5rem 1.25rem 0; }
.text section { margin-top: 2rem; }
.text h3 { margin-top: 1.25rem; }
.text li { margin: 0.5rem 0; }
[lang=en]:not(bdi) { font-family: system-ui, sans-serif; font-size: 1rem; line-height: 1.7; }
article + article { margin-top: 3rem; padding-top: 3rem; border-top: 1px solid var(--line); }
.top { padding: 0.75rem 1.25rem; }
.top a { display: inline-flex; align-items: center; gap: 0.5rem; font-size: 1.6rem; font-weight: 700; text-decoration: none; }
.top .nib { width: 2.75rem; height: 2.75rem; }
footer { padding: 1.5rem 1.25rem 2rem; text-align: center; }
footer a { display: inline-block; padding: 0.35rem 0.75rem; }
`;

type Page = { path: string; title: string; description: string; body: string; style?: string; top?: string };

export const sitePage = ({ path, title, description, body, style = '', top = `<header class="top"><a href="/">${nib}${WORDMARK}</a></header>` }: Page) => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="${ADDRESS}/share.png">
<meta property="og:url" content="${ADDRESS}${path}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0d2633">
<link rel="icon" href="/favicon.png">
<style>${STYLE}${style}</style>
</head>
<body>
${top}
<main>
${body}
</main>
<footer><a href="/about">عن التطبيق</a><a href="/privacy">سياسة الخصوصية</a><a href="mailto:${CONTACT_EMAIL}">راسلنا <bdi lang="en">(Contact)</bdi>: <bdi>${CONTACT_EMAIL}</bdi></a></footer>
</body>
</html>
`;
