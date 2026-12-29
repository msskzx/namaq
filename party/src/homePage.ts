import { nibSvg } from '../../mobile/src/lib/nibMark';
import { SLOGAN, WORDMARK } from '../../shared/brand';
import { ABOUT_CONTENTS, ABOUT_INTRO } from '../../shared/infoPages';
import { CONTACT_EMAIL, PRIVACY_TITLE } from '../../shared/privacy';

const ADDRESS = 'https://namaq.msskzx.workers.dev';
const DESCRIPTION = 'تدبّر القرآن، وتعلّم الحديث والتراجم';
const SCREENS = [
  { title: 'القرآن', file: 'quran' },
  { title: 'الحديث', file: 'hadith' },
  { title: 'التراجم', file: 'tarajim' },
  { title: 'السيرة', file: 'sira' },
  { title: 'الاختبارات', file: 'quiz' },
];

const STYLE = `
@font-face { font-family: Amiri; src: url(/amiri-regular.woff2) format('woff2'); font-display: swap; }
@font-face { font-family: Amiri; font-weight: 700; src: url(/amiri-bold.woff2) format('woff2'); font-display: swap; }
:root { color-scheme: dark; --ink: #f6f3ea; --soft: #c9d8de; --line: #4f8fac; }
* { box-sizing: border-box; }
body { margin: 0; background: #0d2633; color: var(--ink); font: 1.25rem/1.9 Amiri, serif; }
a { color: inherit; text-underline-offset: 0.3em; }
h1, h2, h3, p { margin: 0; }
header { position: relative; overflow: hidden; padding: 4.5rem 1.25rem 12rem; text-align: center; }
header > :not(.sea) { position: relative; }
.sea { position: absolute; inset: auto 0 0; width: 100%; height: 100%; }
.nib { width: 7rem; height: 7rem; }
h1 { font-size: 4rem; line-height: 1.5; }
.slogan { color: var(--soft); }
.line { margin-top: 1.5rem; font-size: 1.75rem; line-height: 1.6; }
.soon { display: inline-block; margin-top: 1.25rem; padding: 0.35rem 1.5rem; border: 1px solid var(--line); border-radius: 14px; }
main { background: #153c50; padding-bottom: 4rem; }
.screens { display: flex; gap: 1.25rem; margin: 0; padding: 0 1.25rem 1rem; list-style: none; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding: 1.25rem; position: relative; top: -7rem; margin-bottom: -4rem; }
.screens li { flex: 0 0 min(72%, 17rem); scroll-snap-align: start; }
.screens img { display: block; width: 100%; height: auto; border-radius: 22px; border: 1px solid #f6f3ea33; background: #15191b; }
h2 { font-size: 1.75rem; line-height: 1.6; }
h3 { margin-top: 0.9rem; font-size: 1.5rem; line-height: 1.6; }
.screens p { color: var(--soft); font-size: 1.1rem; line-height: 1.75; }
.text { max-width: 42rem; margin: 0 auto; padding: 0 1.25rem; }
.text section + section { margin-top: 2.5rem; }
section[lang=en] { font-family: system-ui, sans-serif; font-size: 1rem; line-height: 1.7; }
footer { background: #0d2633; padding: 1.5rem 1.25rem 2rem; text-align: center; }
footer a { display: inline-block; padding: 0.35rem 0.75rem; }
@media (min-width: 70rem) {
  .screens { max-width: 80rem; margin-inline: auto; overflow: visible; }
  .screens li { flex: 1 1 0; }
}
`;

const SEA = `<svg class="sea" viewBox="0 0 1440 800" preserveAspectRatio="none" aria-hidden="true">
<path fill="#123445" d="M0 330Q240 250 480 330T960 330T1440 330V800H0Z"/>
<path fill="#183f54" d="M-120 450Q90 518 300 450T720 450T1140 450T1560 450V800H-120Z"/>
<path fill="#1d5069" d="M0 590Q240 518 480 590T960 590T1440 590V800H0Z"/>
<path fill="#19465d" d="M-120 690Q90 746 300 690T720 690T1140 690T1560 690V800H-120Z"/>
<path fill="#153c50" d="M0 765Q240 725 480 765T960 765T1440 765V800H0Z"/>
</svg>`;

const about = (title: string) => {
  const entry = ABOUT_CONTENTS.find(content => content.title.ar === title);
  if (!entry) throw new Error(`The app's about page has no section «${title}»`);
  return entry.body.ar;
};

export const homePage = () => `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${WORDMARK}: ${DESCRIPTION}</title>
<meta name="description" content="${DESCRIPTION}">
<meta property="og:title" content="${WORDMARK}">
<meta property="og:description" content="${DESCRIPTION}">
<meta property="og:image" content="${ADDRESS}/share.png">
<meta property="og:url" content="${ADDRESS}/">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0d2633">
<link rel="icon" href="/favicon.png">
<style>${STYLE}</style>
</head>
<body>
<header>
${SEA}
<svg class="nib" viewBox="0 0 1024 1024" aria-hidden="true">${nibSvg({ show: '#fff', hide: '#000' }, '#f6f3ea')}</svg>
<h1>${WORDMARK}</h1>
<p class="slogan">${SLOGAN}</p>
<p class="line">${DESCRIPTION}</p>
<p class="soon">قريبًا على App Store، مجانًا</p>
</header>
<main>
<ul class="screens" tabindex="0" aria-label="صور من التطبيق">
${SCREENS.map(({ title, file }) => `<li><img src="/${file}.webp" width="880" height="1912" alt="صفحة من قسم ${title} في التطبيق"><h3>${title}</h3><p>${about(title)}</p></li>`).join('\n')}
</ul>
<div class="text">
<section><h2>عن التطبيق</h2><p>${ABOUT_INTRO.ar}</p></section>
<section><h2>من يصنعه</h2><p>يصنعه محمد خطاب، ومعه من يساهم في تطويره. ليس فيه إعلانات ولا حسابات ولا تتبّع.</p></section>
<section lang="en" dir="ltr"><p>${ABOUT_INTRO.en}</p></section>
</div>
</main>
<footer><a href="mailto:${CONTACT_EMAIL}">راسلنا <bdi lang="en">(Contact)</bdi>: <bdi>${CONTACT_EMAIL}</bdi></a><a href="/privacy">${PRIVACY_TITLE.ar}</a></footer>
</body>
</html>
`;
