import { nibSvg } from '../../mobile/src/lib/nibMark';
import { SLOGAN, WORDMARK } from '../../shared/brand';
import { CONTACT_EMAIL } from '../../shared/privacy';

const ADDRESS = 'https://namaq.msskzx.workers.dev';

export const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const nib = `<svg class="nib" viewBox="0 0 1024 1024" aria-hidden="true">${nibSvg({ show: '#fff', hide: '#000' }, '#fcfbf8')}</svg>`;

const STYLE = `
@font-face { font-family: Amiri; src: url(/amiri-regular.woff2) format('woff2'); font-display: swap; }
@font-face { font-family: Amiri; font-weight: 700; src: url(/amiri-bold.woff2) format('woff2'); font-display: swap; }
:root { color-scheme: dark; --paper: #15191b; --card: #242727; --ink: #fcfbf8; --soft: #c0b7a8; --edge: #edeae21a; --accent: #9dcae3; --fill: #215a76; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--paper); color: var(--ink); font: 1.25rem/1.85 Amiri, serif; }
a { color: inherit; text-decoration: none; }
main a { color: var(--accent); }
a:hover { color: var(--accent); }
h1, h2, h3, p { margin: 0; }
h1 { font-size: clamp(2.5rem, 7vw, 4rem); line-height: 1.4; }
h2 { font-size: 1.75rem; line-height: 1.5; }
h3 { font-size: 1.4rem; line-height: 1.6; }
.soft { color: var(--soft); }
.wide { max-width: 76rem; margin-inline: auto; padding-inline: 1.25rem; }
.text { max-width: 44rem; margin: 0 auto; padding: 3rem 1.25rem 5rem; }
.text section { margin-top: 2.5rem; }
.text h3 { margin-top: 1.25rem; }
.text li { margin: 0.5rem 0; }
[lang=en]:not(bdi) { font-family: system-ui, sans-serif; font-size: 1rem; line-height: 1.7; }
article + article { margin-top: 3rem; padding-top: 3rem; border-top: 1px solid var(--edge); }
.top { display: flex; align-items: center; justify-content: space-between; padding-block: 0.75rem; }
.top a { display: inline-flex; align-items: center; min-height: 2.75rem; }
.brand { gap: 0.5rem; font-size: 1.75rem; font-weight: 700; }
.brand .nib { width: 2.5rem; height: 2.5rem; }
.top nav { display: flex; gap: 1.5rem; color: var(--soft); }
footer { border-top: 1px solid var(--edge); }
footer .wide { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.25rem 2rem; padding-block: 1.5rem; color: var(--soft); }
`;

type Page = { path: string; title: string; description: string; body: string; style?: string };

export const sitePage = ({ path, title, description, body, style = '' }: Page) => `<!doctype html>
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
<meta name="theme-color" content="#15191b">
<link rel="icon" href="/favicon.png">
<style>${STYLE}${style}</style>
</head>
<body>
<header class="top wide"><a class="brand" href="/">${nib}${WORDMARK}</a><nav><a href="/about">عن نمق</a><a href="/privacy">الخصوصية</a></nav></header>
<main>
${body}
</main>
<footer><div class="wide"><span>${SLOGAN}</span><a href="mailto:${CONTACT_EMAIL}">راسلنا <bdi lang="en">(Contact)</bdi>: <bdi>${CONTACT_EMAIL}</bdi></a></div></footer>
</body>
</html>
`;
