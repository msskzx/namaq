import { ABOUT_INTRO, ABOUT_REFERENCES, NAMAQ_NAME } from '../../shared/infoPages';
import { escape, sitePage } from './sitePage';

const PEOPLE = [
  {
    name: 'محمد خطاب',
    role: 'صاحب المشروع والقائم عليه',
    work: 'فكرة نمق وتصميمه واختيار كتبه وتطويره، منذ يوليو ٢٠٢٥.',
  },
  {
    name: 'محمد عزب',
    role: 'البيانات والبحث',
    work: 'ربط الأشخاص والوقائع بمصادرها، ونقل التطبيق إلى قاعدة بيانات واحدة تعمل بلا إنترنت، وفهارس البحث.',
  },
  {
    name: 'مريم خطاب',
    role: 'المراجعة والإصلاح',
    work: 'مراجعة القراءات والأقسام والمتشابهات والأذكار، وإكمال ترتيب السور كلها، وإصلاحات في عرض المتشابهات.',
  },
];

const { verb, noun } = NAMAQ_NAME.ar;

export const aboutPage = () => sitePage({
  path: '/about',
  title: 'عن نمق',
  description: 'ما هو نمق، ومن أين ينقل، ومن عمل عليه',
  body: `<div class="text">
<h1>عن نمق</h1>
<p>${escape(ABOUT_INTRO.ar)}</p>
<p>هو مجاني، وليس فيه إعلانات ولا حسابات ولا تتبّع.</p>
<section><h2>من أين ينقل</h2>${ABOUT_REFERENCES.map(({ ar }) => `<p>${escape(ar)}</p>`).join('')}</section>
<section><h2>معنى الاسم</h2><p>${escape(verb.forms[0])}</p><p>${escape(noun.definition)}</p></section>
<section><h2>من عمل عليه</h2>${PEOPLE.map(({ name, role, work }) => `<h3>${name}</h3><p class="soft">${role}</p><p>${work}</p>`).join('')}</section>
<section lang="en" dir="ltr"><h2>In English</h2><p>${escape(ABOUT_INTRO.en)}</p></section>
</div>`,
});
