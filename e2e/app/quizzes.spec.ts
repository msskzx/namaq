import type { Page } from '@playwright/test';
import { branchNodes, givenAnswer } from '../../shared/quiz/branchAnswers';
import type { Branch } from '../../shared/quran/branches';
import { askedInMushafOrder } from '../../shared/quiz/score';
import { num } from '../../shared/quran/arabicNumber';
import { surahName as S } from '../../shared/quran/surahNames';
import { numberVerses, type Poem } from '../../shared/tajwid/poem';
import poemData from '../../shared/tajwid/tuhfat-al-atfal.json';
import corpus from '../../shared/quran/quranText/corpus';
import type { BranchAyah } from '../../shared/quran/branches';
import type { TreeGroup } from '../../shared/quran/phraseTrees';
import { branchQuestions } from '../../shared/quiz/branchQuestions';
import { askedNodes } from '../../shared/quiz/branchAnswers';
import { narratorQuestions } from '../../shared/quiz/hadith';
import { FEED_QUIZ_NAMES, seededRandom } from '../../shared/quiz/feedQuiz';
import { openContent } from '../phoneContent';

test.beforeAll(async () => { await openContent(); });

const chapters = numberVerses(poemData as Poem);
const anyMarkOrder = (title: string) => new RegExp(`^${title.replace(/[\u064B-\u0652]/g, '').split('').join('[\\u064B-\\u0652]*')}[\\u064B-\\u0652]*$`);
import { backToQuestion, closeSource, drag, expect, firstBoxes, middle, named, onScreen, open, pickKinds, stored, swipePager, test, writeBlank } from './fixtures';

type Run = { questions: { tree: Branch; asked: number[] }[]; current: number };

/** The answer typed for each asked leaf of a question: its words as the tree writes them. */
const answersOf = async (page: Page, index: number) => {
  // The run reaches storage a moment after it starts (mobile/src/lib/soloStore.ts).
  await expect.poll(() => stored(page, 'quiz-solo-run')).not.toBeNull();
  const run = await stored<Run>(page, 'quiz-solo-run');
  const question = run!.questions[index];
  const nodes = branchNodes(question.tree);
  // In the boxes' order, the mushaf's («الطرف ١» first).
  return askedInMushafOrder(question).map(node => givenAnswer(nodes[node]));
};

/** Each asked leaf's first box (recite mode's boxes, owner 2026-11-19), named in the boxes' order. */
const leaves = (page: Page) => firstBoxes(page, 'الطرف \\S+');
// Two ayat that end alike share one answer, so its box is drawn under both.
const leafNames = async (page: Page) => new Set(await leaves(page).evaluateAll(boxes => boxes.map(box => box.getAttribute('aria-label')))).size;
const leaf = (i: number) => `الطرف ${num(i + 1)}`;

/** A one-answer question: a tap selects the choice, «تحقق» answers (owner, 2026-11-21). */
const choose = async (page: Page, label: string) => {
  await page.getByRole('button', { name: label, exact: true }).click();
  await page.getByRole('button', { name: 'تحقق', exact: true }).click();
};

test.beforeEach(async ({ page }) => {
  // The same questions every run: Math.random seeded before the app starts.
  await page.addInitScript(() => {
    let seed = 7;
    Math.random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  });
});

test("the quizzes page: a science's tree puts the tapped kind's question on the page, and the setup still mixes the written kinds", async ({ page }) => {
  await open(page, '/');
  await page.getByRole('link', { name: 'الاختبارات', exact: true }).click();
  // One page to start from: the solo and group quizzes, then the four sciences, each opening its own page with its tree
  // of kinds on top and the tapped kind's question under it (owner, 2026-12-05: design ب, tree above the question).
  await expect(page.getByRole('link', { name: 'اختبار فردي' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'اختبار جماعي' })).toBeVisible();
  await page.getByRole('link', { name: 'السيرة والتاريخ' }).click();
  await expect(page).toHaveURL(/\/quiz\/science\?id=history/);
  await page.getByRole('radio', { name: 'ما الكنية؟', exact: true }).click();
  await expect(page.getByRole('radio', { name: 'ما الكنية؟', exact: true })).toBeChecked();
  await expect(page.getByRole('heading', { name: 'ما الكنية؟', exact: true })).toBeVisible();
  // «خمسة أسئلة منه» starts a quiz of that kind alone.
  await page.getByRole('button', { name: 'خمسة أسئلة منه' }).click();
  await expect(page).toHaveURL(/\/quiz\/play/);
  await expect(page.getByText(/^ما كنية /).filter({ visible: true }).first()).toBeVisible();

  await open(page, '/quiz/solo');
  await pickKinds(page, 'ENDS', 'OPENINGS');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect(page).toHaveURL(/\/quiz\/play/);
  // The ayah's words are boxes on its own page; the first is written into.
  await expect(page.getByRole('button', { name: 'اكتب هذه الكلمة' }).first()).toBeVisible();
  await page.getByRole('button', { name: 'أظهر الآية التالية' }).click();
  await page.getByRole('button', { name: 'نسيتها' }).click();
  await expect.poll(async () => Object.keys(await stored<Record<string, unknown>>(page, 'ayah-forgot') ?? {}).length).toBe(1);
});

test('the quizzes search finds questions by their words, narrows them by kind, and opens one alone to share (owner, 2026-12-22)', async ({ page }) => {
  await open(page, '/quizzes');
  await page.getByPlaceholder('ابحث في الاختبارات').fill('صفية');
  await expect(page.getByRole('heading', { name: 'أسئلة فيها «صفية»' })).toBeVisible();
  const all = page.getByRole('radio', { name: 'الكل' });
  await expect(all).toBeChecked({ timeout: 60_000 });
  const cards = page.getByRole('button', { name: /الجواب: / });
  await expect(cards.first()).toBeVisible();
  const kinds = page.getByRole('radiogroup', { name: 'نوع السؤال' }).getByRole('radio');
  const kind = kinds.nth(1);
  const name = (await kind.getAttribute('aria-label'))!;
  await kind.click();
  await expect(kind).toBeChecked();
  await expect(cards).not.toHaveCount(0);
  for (const text of await cards.allTextContents()) expect(text.startsWith(name)).toBe(true);
  await cards.first().click();
  await expect(page).toHaveURL(/\/quiz\/found\?/);
  await expect(page.getByRole('button', { name: /شارك/ }).first()).toBeVisible();
});

// Owner, 2026-12-28: each science is a wide card with its picture, one to a row, all of one size.
test('the quizzes tab gives each science a card as wide as the page', async ({ page }) => {
  await open(page, '/quizzes');
  const sciences = ['علوم القرآن', 'علوم اللغة العربية', 'علوم الحديث', 'السيرة والتاريخ'].map(name => page.getByRole('link', { name: new RegExp(`^${name}`) }));
  await expect(sciences[0]).toBeVisible();
  const boxes = await Promise.all(sciences.map(science => science.boundingBox()));
  for (const box of boxes) expect(box!.width).toBeGreaterThan(page.viewportSize()!.width * 0.9);
  expect(new Set(boxes.map(box => Math.round(box!.height))).size).toBe(1);
});

// Owner, 2026-12-16: choice rows sat against the outer card's border. They keep an inset inside it, with a
// smaller corner than the card's, and the strip stays full-bleed at its foot.
test('quiz choices sit inside the card with an inset, and the strip stays full-bleed', async ({ page }) => {
  await open(page, '/quiz/science?id=history');
  await page.getByRole('radio', { name: 'ما الكنية؟', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'ما الكنية؟', exact: true })).toBeVisible();
  const strip = page.getByRole('toolbar', { name: 'أدوات السؤال' }).filter({ visible: true }).first();
  await expect(strip).toBeVisible();
  const card = strip.locator('xpath=ancestor::div[@data-testid="card" or @data-testid="feed-card"][1]');
  const measure = () => card.evaluate(root => {
    const box = root.getBoundingClientRect();
    const choices = [...root.querySelectorAll('[role="button"][aria-selected], [role="button"][aria-checked]')]
      .map(el => el.getBoundingClientRect()).filter(rect => rect.width > 0 && rect.height > 0);
    const stripEl = root.querySelector('[role="toolbar"]')!.getBoundingClientRect();
    const radius = choices.length ? parseFloat(getComputedStyle(root.querySelector('[role="button"][aria-selected], [role="button"][aria-checked]')!).borderTopLeftRadius) : 0;
    return {
      choices: choices.length,
      left: Math.min(...choices.map(rect => rect.left - box.left)),
      right: Math.min(...choices.map(rect => box.right - rect.right)),
      top: Math.min(...choices.map(rect => rect.top - box.top)),
      radius,
      stripLeft: stripEl.left - box.left,
      stripRight: box.right - stripEl.right,
    };
  });
  await expect.poll(async () => (await measure()).choices).toBeGreaterThan(1);
  const at = await measure();
  expect(at.left).toBeGreaterThanOrEqual(12);
  expect(at.right).toBeGreaterThanOrEqual(12);
  expect(at.top).toBeGreaterThanOrEqual(12);
  expect(at.radius).toBeLessThan(14);
  expect(Math.abs(at.stripLeft)).toBeLessThanOrEqual(1);
  expect(Math.abs(at.stripRight)).toBeLessThanOrEqual(1);
});

// Owner, 2026-12-30: four subjects and nothing picked, on every visit; what was narrowed behind «خيارات أخرى» stays in sight.
test('the solo setup opens with nothing picked, says what a subject and the options hold, and is empty again on the next visit', async ({ page }) => {
  await open(page, '/quiz/solo');
  const start = page.getByRole('button', { name: 'ابدأ الاختبار' });
  await expect(start).toBeDisabled();
  await expect(start).toBeInViewport();
  await expect(page.getByRole('checkbox')).toHaveCount(0);
  await pickKinds(page, 'RECITE', 'BRANCHES');
  await expect(page.getByRole('button', { name: `علوم القرآن، ${FEED_QUIZ_NAMES.RECITE}، ${FEED_QUIZ_NAMES.BRANCHES}` })).toBeVisible();
  await expect(start).toBeEnabled();
  await expect(start).toBeInViewport();
  await page.getByRole('button', { name: 'خيارات أخرى، الجزء ٣٠', exact: true }).click();
  await page.getByRole('button', { name: 'صعب', exact: true }).click();
  await page.getByRole('button', { name: 'تم', exact: true }).click();
  await expect(page.getByRole('button', { name: 'خيارات أخرى، الجزء ٣٠، صعب' })).toBeVisible();
  await open(page, '/quiz/solo');
  await expect(start).toBeDisabled();
  await pickKinds(page, 'BRANCHES');
  await expect(page.getByRole('button', { name: 'خيارات أخرى، الجزء ٣٠، صعب' })).toBeVisible();
});

test('«من راوي الحديث؟» folds the hadith, asks by chips, and once answered writes nothing of ours under the choices and no «الشاهد» (owner, 2026-12-12), and one «افتح» to the place', async ({ page }) => {
  const pastThreeLines = 500;
  const longAt = (seed: number) => narratorQuestions(seededRandom(seed))[0].promptArabic.length > pastThreeLines;
  let seed = 1;
  while (!longAt(seed)) seed++;
  await open(page, `/quiz/science?id=hadith&kind=HADITH_NARRATOR&seed=${seed}`);
  // The hadith opens folded, «النص كاملًا» under it (owner, 2026-11-24: sketch question-look design أ),
  // only when it runs past three lines, and the button opens and folds it (owner, 2026-12-12: it did nothing).
  const ask = page.getByText('عن أي صحابي روى البخاري هذا الحديث؟');
  await expect(page.getByRole('button', { name: 'النص كاملًا' })).toBeVisible();
  // Measured from the card's head, since the page also scrolls itself to a new question.
  const head = page.getByRole('heading', { name: 'من راوي الحديث؟', exact: true });
  const below = async () => (await ask.boundingBox())!.y - (await head.boundingBox())!.y;
  const folded = await below();
  await page.getByRole('button', { name: 'النص كاملًا' }).click();
  await expect.poll(below).toBeGreaterThan(folded);
  await page.getByRole('button', { name: 'اطوِ النص' }).click();
  await expect.poll(below).toBe(folded);
  const choices = page.getByRole('button').filter({ hasText: /^(?!سؤال آخر|خمسة أسئلة منه|تحقق|تلميح|النص كاملًا|اختبار)/ });
  const headAt = (await head.boundingBox())!.y;
  const stop = (await page.getByRole('button', { name: 'سؤال آخر' }).boundingBox())!.y;
  for (let i = 0; i < await choices.count(); i++) {
    const box = await choices.nth(i).boundingBox();
    if (box && box.y > headAt && box.y < stop) { await choices.nth(i).click(); break; }
  }
  await page.getByRole('button', { name: 'تحقق', exact: true }).filter({ visible: true }).first().click();
  await expect(page.getByText('الشاهد', { exact: true })).toHaveCount(0);
  await expect(page.getByText(/من الأربعين$/)).toHaveCount(0);
  await expect(page.getByText(/^النووي، /)).toHaveCount(0);
  await expect(page.getByText(/^قال النووي/)).toHaveCount(0);
  // Answered, the card stays within the screen (it ran to nearly three screens with the whole view under it).
  const screen = page.viewportSize()!.height;
  expect((await page.getByRole('button', { name: 'سؤال آخر' }).boundingBox())!.y - (await head.boundingBox())!.y).toBeLessThan(screen);
  // One way to the answer's place on a card: its «افتح» (owner, 2026-12-05: not «افتح» and «مصدره» both).
  await expect(page.getByRole('button', { name: 'افتح مصدر الجواب' })).toHaveCount(0);
  await page.getByRole('button', { name: 'افتح ما يشرح الجواب' }).click();
  await expect(page).toHaveURL(/\/hadith-forty/);
});

test.describe('a question answered wrong', () => {
  // Missed in the feed, its rest over yesterday (shared/quiz/missedQuestions.ts).
  test.use({ seed: { 'missed-questions': { 'TARAJIM_KUNYA:11': { kind: 'TARAJIM_KUNYA', seed: 11, step: 1, due: Date.now() - 86_400_000 } } } });

  test('comes back in «عادت إليك», a card that opens those questions on a page of their own', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('link', { name: 'الاختبارات', exact: true }).click();
    // Owner, 2026-12-05: the card on the quizzes page, the questions alone on their page.
    await page.getByRole('link', { name: 'عادت إليك' }).click();
    await expect(page).toHaveURL(/\/quiz\/missed/);
    await expect(page.getByRole('heading', { name: 'ما الكنية؟', exact: true })).toBeVisible();
  });
});

test('a solo quiz: right, wrong and empty answers, resume after reload, then the result', async ({ page }) => {
  await open(page, '/quiz/solo');
  await pickKinds(page, 'BRANCHES');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect(page).toHaveURL(/\/quiz\/play/);
  await expect(leaves(page).first()).toBeVisible();

  const right = await answersOf(page, 0);
  const run = (await stored<Run>(page, 'quiz-solo-run'))!.questions;
  await expect.poll(() => leafNames(page)).toBe(right.length);
  for (const [i, answer] of right.entries()) await writeBlank(page, leaf(i), answer);
  // Quizzes draw the matrix only (owner, 2026-11-17).
  await expect(page.getByRole('button', { name: 'عرض الشجرة' })).toHaveCount(0);
  await page.getByRole('button', { name: 'تحقق', exact: true }).click();
  await expect(page.getByLabel('السؤال ١ - صحيح')).toBeVisible();

  await page.getByRole('button', { name: 'التالي' }).click();
  await expect(leaves(page).first()).toHaveAccessibleName('الطرف ١، الكلمة ١');
  const count = await leafNames(page);
  for (let i = 0; i < count; i++) await writeBlank(page, leaf(i), 'كلام خطأ');
  await page.getByRole('button', { name: 'تحقق', exact: true }).click();
  await expect(page.getByLabel('السؤال ٢ - خطأ')).toBeVisible();

  // With nothing typed the button reads «أظهر الجواب»: the way on for one who does not know (owner, 2026-11-21; named 2026-12-13).
  await page.getByRole('button', { name: 'التالي' }).click();
  await expect(page.getByRole('button', { name: 'تحقق', exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'أظهر الجواب', exact: true }).click();
  await expect(page.getByLabel('السؤال ٣ - أظهرت الجواب')).toBeVisible();

  await page.getByRole('button', { name: 'التالي' }).click();
  await writeBlank(page, leaf(0), 'شيء');
  await expect.poll(async () => JSON.stringify(await stored(page, 'quiz-solo-run'))).toContain('شيء');
  await page.reload();
  await expect(leaves(page).first()).toHaveAccessibleName('الطرف ١، الكلمة ١: شيء');
  await expect(page.getByLabel('السؤال ١ - صحيح')).toBeVisible();

  const send = page.getByRole('button', { name: 'عرض النتيجة' });
  const next = page.getByRole('button', { name: 'التالي' });
  for (let i = 0; i < 15; i++) {
    await expect(send.or(next)).toBeVisible();
    if (await send.count()) break;
    await next.click();
  }
  await expect(page.getByLabel(`السؤال ${num(run.length)} من ${num(run.length)}`)).toBeVisible();
  await send.click();
  await expect(page.getByRole('heading', { name: 'سؤال واحد بلا إجابة' })).toBeVisible();
  await page.getByRole('button', { name: 'عُد إليها' }).click();
  await expect(page.getByRole('heading', { name: 'سؤال واحد بلا إجابة' })).toHaveCount(0);
  await send.click();
  await page.getByRole('button', { name: 'اعتمد الإجابات' }).click();
  // The result counts questions first, parts under it (fix 3), then what was missed, retried alone (end screen).
  await expect(page.getByText(`١ من ${num(run.length)} أسئلة`, { exact: true })).toBeVisible();
  await expect(page.getByText(/^\S+ من \S+ (طرفًا|أطراف)$/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'للمراجعة' })).toBeVisible();
  await expect(page.getByRole('button', { name: /، أظهرت الجواب$/ })).toBeVisible();
  await page.getByRole('button', { name: /، صحيح$/ }).click();
  await expect(page.getByText(/أطراف$/)).toBeVisible();
  await page.getByRole('button', { name: 'العودة للنتيجة' }).click();
  await expect(page.getByRole('button', { name: 'اختبار جديد' })).toBeVisible();
  await page.getByRole('button', { name: 'أعد أسئلة المراجعة' }).click();
  await expect(page.getByLabel(`السؤال ١ من ${num(run.length - 1)}`)).toBeVisible();
});

test('a solo quiz turns between questions with a sideways swipe, and lands on the whole of the next one', async ({ page }) => {
  // Owner, 2026-12-04: the hand-made swipe left a question parked half off the screen; the quiz now pages like iOS (ui/Pager).
  await open(page, '/quiz/solo');
  await pickKinds(page, 'BRANCHES');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect(leaves(page).first()).toBeVisible();
  const current = async () => (await stored<Run>(page, 'quiz-solo-run'))?.current;
  const whole = async () => (await leaves(page).count()) > 0 && (await onScreen(page, leaves(page))).length === await leaves(page).count();
  await expect.poll(current).toBe(0);
  // A finger let go past the middle turns the page; one let go before it falls back. Either way a whole question shows.
  await swipePager(page, 0.6);
  await expect.poll(current).toBe(1);
  // The current question's ring travels with the swipe and rests on the new circle (UX audit M3, owner 2026-12-13).
  const ringOn = async (label: string) => {
    const [ring, circle] = await Promise.all([page.getByTestId('question-ring').boundingBox(), page.getByLabel(label).boundingBox()]);
    return !!ring && !!circle && Math.abs(ring.x + ring.width / 2 - (circle.x + circle.width / 2)) < 2;
  };
  await expect.poll(() => ringOn('السؤال ٢ - بدون إجابة')).toBe(true);
  await expect.poll(whole).toBe(true);
  await swipePager(page, -0.3);
  await expect.poll(whole).toBe(true);
  expect(await current()).toBe(1);
  await swipePager(page, -1);
  await expect.poll(current).toBe(0);
  await expect.poll(whole).toBe(true);
  await expect.poll(() => ringOn('السؤال ١ - بدون إجابة')).toBe(true);
});

test('a long ayah before a tree question wraps word by word inside the page, never past its edge', async ({ page }) => {
  // The audit saw al-An'am 92 run past the card's left edge (2026-12-13): a row of AyahFlow held the words before the
  // blanks as one item that could not wrap. Al-Baqarah 282, the longest such opening, stands in for every long one.
  const question = branchQuestions(corpus.ayat as BranchAyah[], null, (corpus.trees as TreeGroup[]).filter(tree => tree.id === 'ليس عليكم'))[0];
  expect(question.prefixes.some(prefix => prefix.keys.includes('2:282'))).toBe(true);
  await open(page, '/quiz/solo');
  await pickKinds(page, 'BRANCHES');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect.poll(() => stored(page, 'quiz-solo-run')).not.toBeNull();
  const run = (await stored<Run & Record<string, unknown>>(page, 'quiz-solo-run'))!;
  run.questions[0] = { ...question, asked: askedNodes(question.tree, 1, () => 0.5) };
  await page.evaluate(next => localStorage.setItem('quiz-solo-run', JSON.stringify(next)), run);
  await page.reload();
  await expect(page.getByText(`${S(2)} ${num(282)}`, { exact: true })).toBeVisible();
  const opening = question.prefixes.find(prefix => prefix.keys.includes('2:282'))!.word!;
  const boxes = await page.locator('div, span').evaluateAll((nodes, words) => nodes
    .filter(node => !node.children.length && (node.textContent ?? '').trim().length > 1 && words.includes((node.textContent ?? '').trim()))
    .map(node => node.getBoundingClientRect().toJSON() as DOMRect), opening);
  const width = page.viewportSize()!.width;
  // The pager draws the questions beside this one off the screen; only words on this page count.
  const here = boxes.filter(box => box.right > 0 && box.left < width);
  expect(here.length).toBeGreaterThan(1);
  expect(here.filter(box => box.left < -1 || box.right > width + 1)).toEqual([]);
});

test('a solo quiz is a full-screen task: no back arrow, nothing leaves it, and «ترك الاختبار» asks once an answer is typed', async ({ page }) => {
  await open(page, '/quiz/solo');
  await pickKinds(page, 'BRANCHES');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect(page).toHaveURL(/\/quiz\/play/);
  await expect(leaves(page).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'رجوع', exact: true }).filter({ visible: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'أظهر الجواب', exact: true }).click();
  await expect(page.getByLabel(/^السؤال ١ - /)).toBeVisible();
  await expect(page.getByRole('button', { name: 'افتح في متشابهات القرآن' }).filter({ visible: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'التالي' }).click();
  await writeBlank(page, leaf(0), 'شيء');
  await page.getByRole('button', { name: 'ترك الاختبار', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'هل تريد الخروج؟' })).toBeVisible();
  await page.getByRole('button', { name: 'ابقَ', exact: true }).first().click();
  await expect(page.getByRole('heading', { name: 'هل تريد الخروج؟' })).toHaveCount(0);
  await expect(page).toHaveURL(/\/quiz\/play/);
  await page.getByRole('button', { name: 'ترك الاختبار', exact: true }).click();
  await page.getByRole('button', { name: 'اخرج', exact: true }).click();
  await expect(page).toHaveURL(/\/quiz\/solo/);
  await expect.poll(() => stored(page, 'quiz-solo-run')).toBeNull();
});

test('a quiz the app was pulled away from (reopened on home, an alert, a link) is brought back by «عُد إلى الاختبار», not opened a second time', async ({ page }) => {
  await open(page, '/quiz/solo');
  await pickKinds(page, 'BRANCHES');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect(page).toHaveURL(/\/quiz\/play/);
  await page.getByRole('button', { name: 'أظهر الجواب', exact: true }).click();
  await expect(page.getByLabel(/^السؤال ١ - /)).toBeVisible();
  await expect.poll(() => stored(page, 'quiz-solo-run')).not.toBeNull();
  await open(page, '/');
  await page.getByRole('button', { name: 'عُد إلى الاختبار' }).click();
  await expect(page).toHaveURL(/\/quiz\/play/);
  await expect(page.getByLabel(/^السؤال ١ - /)).toBeVisible();
  await expect(page.getByRole('button', { name: 'عُد إلى الاختبار' })).toHaveCount(0);
});

test('a solo quiz of which surah and recite questions: pick, reveal, then the result, with one way to the mushaf', async ({ page }) => {
  await open(page, '/quiz/solo');
  await pickKinds(page, 'SURAH', 'RECITE');
  await expect(page.getByText('عدد الإجابات')).toHaveCount(0);
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect(page).toHaveURL(/\/quiz\/play/);
  await expect.poll(() => stored(page, 'quiz-solo-run')).not.toBeNull();
  const run = await stored<{ questions: { family: string; correctAnswer: string; choices: { value: string; labelArabic: string }[] }[] }>(page, 'quiz-solo-run');
  for (const [index, question] of run!.questions.entries()) {
    if (question.family === 'RECITE') {
      await page.getByRole('button', { name: 'أظهر الآية التالية' }).click();
      await page.getByRole('button', { name: 'حفظتها' }).click();
    } else await choose(page, question.choices.find(choice => choice.value === question.correctAnswer)!.labelArabic);
    await expect(page.getByRole('button', { name: 'في المصحف' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'افتح مصدر الجواب' }).filter({ visible: true })).toHaveCount(0);
    await page.getByRole('button', { name: index === run!.questions.length - 1 ? 'عرض النتيجة' : 'التالي' }).click();
  }
  await expect(page.getByText('٥ من ٥ أسئلة', { exact: true })).toBeVisible();
});

test('a compare quiz: the matrix only, a right and a wrong blank, then the result', async ({ page }) => {
  await open(page, '/quiz/solo');
  await pickKinds(page, 'COMPARE');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect(page).toHaveURL(/\/quiz\/play/);
  await expect.poll(() => stored(page, 'quiz-solo-run')).not.toBeNull();
  const run = await stored<{ questions: { compare: { asked: { words: string[] }; blanks: [number, number][] } }[] }>(page, 'quiz-solo-run');
  const blanks = firstBoxes(page, 'الفراغ \\S+');
  const first = run!.questions[0].compare;
  await expect(blanks).toHaveCount(first.blanks.length);
  // No tree to switch to (owner, 2026-11-17).
  await expect(page.getByRole('button', { name: 'عرض الشجرة' })).toHaveCount(0);
  for (const [i, [from, to]] of first.blanks.entries()) await writeBlank(page, `الفراغ ${num(i + 1)}`, first.asked.words.slice(from, to).join(' '));
  await page.getByRole('button', { name: 'تحقق', exact: true }).click();
  await expect(page.getByLabel('السؤال ١ - صحيح')).toBeVisible();
  await expect(page.getByRole('button', { name: 'افتح في مقارنة السور' })).toHaveCount(0);

  await page.getByRole('button', { name: 'التالي' }).click();
  await writeBlank(page, 'الفراغ ١', 'كلام خطأ');
  await page.getByRole('button', { name: 'تحقق', exact: true }).click();
  await expect(page.getByText('كتبتَ:').first()).toBeVisible();

  const send = page.getByRole('button', { name: 'عرض النتيجة' });
  const next = page.getByRole('button', { name: 'التالي' });
  for (let i = 0; i < 15; i++) {
    await expect(send.or(next)).toBeVisible();
    if (await send.count()) break;
    await next.click();
  }
  await send.click();
  await page.getByRole('button', { name: 'اعتمد الإجابات' }).click();
  await expect(page.getByText(/^١ من \S+ أسئلة$/)).toBeVisible();
  await page.getByRole('button', { name: /، صحيح$/ }).click();
  await expect(page.getByText(/فراغات$/)).toBeVisible();
});

// «السيرة والغزوات» (owner, 2026-11-18): the sira stories and battles as a quiz kind, each answer with its source under it.
test('a solo quiz of the sira and battles: pick the right answers, each shows its source collapsed to the book, then the result', async ({ page }) => {
  await open(page, '/quiz/solo');
  await pickKinds(page, 'SIRA');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect(page).toHaveURL(/\/quiz\/play/);
  await expect.poll(() => stored(page, 'quiz-solo-run')).not.toBeNull();
  const run = await stored<{ questions: { family: string; correctAnswer: string; choices: { value: string; labelArabic: string }[] }[] }>(page, 'quiz-solo-run');
  expect(run!.questions.every(question => question.family === 'SIRA')).toBe(true);
  for (const [index, question] of run!.questions.entries()) {
    await choose(page, question.choices.find(choice => choice.value === question.correctAnswer)!.labelArabic);
    await expect(page.getByText(/سير أعلام النبلاء|صحيح البخاري|صحيح مسلم/).first()).toBeVisible();
    if (index === 0) {
      // Collapsed to the book's name (owner, 2026-11-19); a tap opens where in it the answer is.
      const book = page.getByRole('button', { name: /سير أعلام النبلاء|صحيح البخاري|صحيح مسلم/ }).first();
      const places = page.getByText(/ص [٠-٩]|رقم [٠-٩]/);
      const before = await places.count();
      await book.click();
      await expect.poll(() => places.count()).toBeGreaterThan(before);
      await closeSource(page);
    }
    await page.getByRole('button', { name: index === run!.questions.length - 1 ? 'عرض النتيجة' : 'التالي' }).click();
  }
  await expect(page.getByText('٥ من ٥ أسئلة', { exact: true })).toBeVisible();
});

test('an unchecked choice survives navigation and reload, remains editable and scores on submission', async ({ page }) => {
  await open(page, '/quiz/solo');
  await pickKinds(page, 'SIRA');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  type DraftRun = { typed: string[][]; questions: { correctAnswer: string; choices: { value: string; labelArabic: string }[] }[] };
  const saved = () => stored<DraftRun>(page, 'quiz-solo-run');
  await expect.poll(saved).not.toBeNull();
  const { questions } = (await saved())!;
  const { choices, correctAnswer } = questions[0];
  const wrong = choices.find(choice => choice.value !== correctAnswer)!;
  const right = choices.find(choice => choice.value === correctAnswer)!;
  await page.getByRole('button', { name: wrong.labelArabic, exact: true }).click();
  const pending = page.getByLabel('السؤال ١ - إجابة بانتظار التحقق');
  await expect(pending).toBeVisible();
  await page.getByRole('button', { name: 'التالي' }).click();
  await expect.poll(async () => (await saved())?.typed[0][0]).toBe(wrong.value);
  await page.reload();
  await pending.click();
  await expect(page.getByRole('button', { name: wrong.labelArabic, exact: true })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('button', { name: right.labelArabic, exact: true }).click();
  await page.getByLabel(`السؤال ${num(questions.length)} - بدون إجابة`).click();
  await page.getByRole('button', { name: 'عرض النتيجة' }).click();
  await page.getByRole('button', { name: 'اعتمد الإجابات' }).click();
  await expect(page.getByRole('button', { name: /، صحيح$/ })).toHaveCount(1);
});

test.describe('one surah memorized', () => {
  test.use({ seed: { memorized: { unit: 'surah', picked: [1] } } });

  test('expanding a quiz from one surah explains the scope and leaves memorization untouched', async ({ page }) => {
    await open(page, '/quiz/solo');
    await pickKinds(page, 'SURAH');
    const start = page.getByRole('button', { name: 'ابدأ الاختبار' });
    await expect(start).toBeDisabled();
    await expect(page.getByText(/من محفوظك.*أضف سورة أخرى/)).toBeVisible();
    await page.getByRole('button', { name: 'وسّع نطاق الاختبار' }).click();
    const sheet = page.getByRole('dialog');
    await sheet.getByRole('button', { name: `٢ ${S(2)}`, exact: true }).click();
    await sheet.getByRole('button', { name: 'تم', exact: true }).click();
    await expect(page.getByText(/نُكملها بأسماء سور قريبة/)).toBeVisible();
    await start.click();
    const run = () => stored<{ questions: { ayahKey: string }[] }>(page, 'quiz-solo-run');
    await expect.poll(run).not.toBeNull();
    const questions = (await run())!.questions;
    expect(questions.length).toBeGreaterThan(0);
    expect(questions.every(question => /^(1|2):/.test(question.ayahKey))).toBe(true);
    expect(await stored(page, 'memorized')).toEqual({ unit: 'surah', picked: [1] });
  });
});

test('a right pick fills with green, and a right answer you missed keeps only its outline', async ({ page }) => {
  // Owner, 2026-12-14: the fill always means "you got it".
  await open(page, '/quiz/solo');
  await pickKinds(page, 'SIRA');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect.poll(() => stored(page, 'quiz-solo-run')).not.toBeNull();
  const run = await stored<{ questions: { correctAnswer: string; choices: { value: string; labelArabic: string }[] }[] }>(page, 'quiz-solo-run');
  // Its name says «صحيح» too, for who can't see the green.
  const filled = (label: string) => page.getByRole('button', { name: `${label}، صحيح`, exact: true }).evaluate(button =>
    [...button.querySelectorAll('div')].some(layer => getComputedStyle(layer).backgroundColor === 'rgb(76, 96, 70)'));
  const [first, second] = run!.questions;
  const right = (question: typeof first) => question.choices.find(choice => choice.value === question.correctAnswer)!.labelArabic;
  await choose(page, right(first));
  await expect.poll(() => filled(right(first))).toBe(true);
  await page.getByRole('button', { name: 'التالي' }).click();
  await choose(page, second.choices.find(choice => choice.value !== second.correctAnswer)!.labelArabic);
  await expect.poll(() => filled(right(second))).toBe(false);
});

test('a solo quiz looks an answer up in the poem, and after the answer shows the verse that gives it', async ({ page }) => {
  await open(page, '/quiz/solo');
  await pickKinds(page, 'TUHFA_COMPLETE');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect(page).toHaveURL(/\/quiz\/play/);
  await expect.poll(() => stored(page, 'quiz-solo-run')).not.toBeNull();
  const run = await stored<{ questions: { correctAnswer: string; look: { mark: number } }[] }>(page, 'quiz-solo-run');
  const question = run!.questions[0];
  await page.getByRole('button', { name: 'ابحث عن الجواب' }).click();
  // The whole poem, its first chapter and its last.
  await expect(page.getByRole('heading', { name: chapters[0].title })).toBeVisible();
  await expect(page.getByRole('heading', { name: chapters.at(-1)!.title })).toBeAttached();
  await backToQuestion(page);
  await choose(page, question.correctAnswer);
  await expect(page.getByRole('button', { name: 'ابحث عن الجواب' })).toHaveCount(0);
  // «افتح» opens only the chapter of the verse that answers, the verse lit (owner, 2026-11-24: in a sheet).
  await page.getByRole('button', { name: 'افتح مصدر الجواب' }).click();
  await expect(page.getByLabel(`${num(question.look.mark)}: `, { exact: false }).first()).toBeVisible();
  const chapter = chapters.find(part => part.verses.some(verse => verse.number === question.look.mark))!;
  await expect(page.getByRole('heading', { name: anyMarkOrder(chapter.title) })).toBeVisible();
  for (const other of chapters.filter(part => part !== chapter)) await expect(page.getByRole('heading', { name: anyMarkOrder(other.title) })).toHaveCount(0);
});

test('a solo quiz of the year of a thing looks it up on the timeline, then names the book', async ({ page }) => {
  await open(page, '/quiz/solo');
  await pickKinds(page, 'TARAJIM_LIFE');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect(page).toHaveURL(/\/quiz\/play/);
  await expect.poll(() => stored(page, 'quiz-solo-run')).not.toBeNull();
  const run = await stored<{ questions: { promptArabic: string; correctAnswer: string; choices: { value: string; labelArabic: string }[] }[] }>(page, 'quiz-solo-run');
  const question = run!.questions[0];
  // The look-up is the person's «حياته» on the year ruler (owner, 2026-12-04, #1393), one year at a time.
  await page.getByRole('button', { name: 'ابحث عن الجواب' }).click();
  await expect(page.getByRole('button', { name: /^(السنة [٠-٩]+|قبل الهجرة)$/ }).first()).toBeVisible();
  await backToQuestion(page);
  await choose(page, question.choices[Number(question.correctAnswer)].labelArabic);
  await expect(page.getByText('سير أعلام النبلاء').first()).toBeVisible();
});

test('a hint shows the person without links, and so does «افتح» after the answer', async ({ page }) => {
  await open(page, '/quiz/solo');
  await pickKinds(page, 'TARAJIM_VIRTUE');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect.poll(() => stored(page, 'quiz-solo-run')).not.toBeNull();
  const run = await stored<{ questions: { correctAnswer: string; choices: { value: string; labelArabic: string }[] }[] }>(page, 'quiz-solo-run');
  const question = run!.questions[0];
  // The hint is for looking and coming back (owner, 2026-12-02): nothing in it leaves the question.
  await page.getByRole('button', { name: 'ابحث عن الجواب' }).click();
  await expect(page.getByText('مناقبه', { exact: false }).or(page.getByText('مناقبها', { exact: false })).first()).toBeVisible();
  await expect(page.getByRole('link')).toHaveCount(0);
  await backToQuestion(page);
  await choose(page, question.choices.find(choice => choice.value === question.correctAnswer)!.labelArabic);
  // Answered, the source still opens over the quiz, which nothing leaves until «ترك الاختبار» (owner, 2026-12-03).
  await page.getByRole('button', { name: 'افتح مصدر الجواب' }).click();
  await expect(page.getByRole('button', { name: 'رجوع إلى السؤال' })).toBeVisible();
  await expect(page.getByRole('link')).toHaveCount(0);
});

// «رتّب السور» mixes 4-surah runs with one whole-juz question per juz (owner, 2026-12-07); a test turns the pages to the one it needs.
async function turnTo(page: Page, prompt: string) {
  await expect.poll(() => stored(page, 'quiz-solo-run')).not.toBeNull();
  const run = await stored<{ questions: { promptArabic: string }[] }>(page, 'quiz-solo-run');
  const at = run!.questions.findIndex(question => question.promptArabic === prompt);
  expect(at).toBeGreaterThanOrEqual(0);
  if (at > 0) await swipePager(page, at);
  await expect.poll(async () => (await stored<{ current: number }>(page, 'quiz-solo-run'))!.current).toBe(at);
  return at;
}

test.describe('«رتّب السور»', () => {
  test.use({ seed: { 'quiz-solo-settings': { list: { filters: { categories: 'mutashabeh' }, range: { from: 30, to: 30 }, saved: false }, difficulty: 'medium', leaves: 3, length: 5 } } });

  test('one list: a surah dragged lands in its place, the rest shift, a tap shows its card unnamed, and each in its place earns its share', async ({ page }) => {
    await open(page, '/quiz/solo');
    await pickKinds(page, 'ORDER');
    await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
    const at = await turnTo(page, 'رتّب هذه السور كما في المصحف');
    await expect(page.getByText('اسحب السورة إلى مكانها', { exact: false }).and(page.locator(':not([aria-hidden="true"] *)'))).toBeVisible();
    const run = await stored<{ questions: { choices: { value: string; labelArabic: string }[]; order: string[] }[] }>(page, 'quiz-solo-run');
    const { choices, order } = run!.questions[at];
    const name = (value: string) => choices.find(choice => choice.value === value)!.labelArabic;
    const rowAt = (i: number) => page.getByLabel(new RegExp(`^${num(Number(order[i]))}، `)).and(page.locator(':not([aria-hidden="true"] *)'));
    const nameAt = async (i: number) => (await rowAt(i).getAttribute('aria-label'))!.split('، ')[1];
    // The list never starts in the mushaf order (owner, 2026-12-15), and each row sits by a surah's own number, which never moves.
    expect(await Promise.all(order.map((_, i) => nameAt(i)))).not.toEqual(order.map(name));
    // The first surah, dragged from wherever it is onto the first place, lands there; the others keep their order around it.
    const before = await Promise.all(order.map((_, i) => nameAt(i)));
    const from = before.indexOf(name(order[0]));
    await drag(page, rowAt(from), await middle(rowAt(0)));
    await expect(rowAt(0)).toHaveAccessibleName(`${num(Number(order[0]))}، ${name(order[0])}`);
    expect(await Promise.all(order.map((_, i) => nameAt(i)))).toEqual([name(order[0]), ...before.filter(each => each !== name(order[0]))]);
    // A tap is the hint: the surah's card, with the end of the surah before it but not its name or the asked surah's number.
    await rowAt(1).click();
    const card = page.getByRole('dialog');
    await expect(card.getByText('آخر السورة التي قبلها')).toBeVisible();
    // Scrolled down, the hint holds the answer itself, as every hint does (owner, 2026-12-15): the asked surahs in the mushaf's order.
    for (const value of order) await expect(card.getByLabel(new RegExp(`^سورة ${name(value)}، `))).toHaveCount(1);
    await card.getByRole('button', { name: 'رجوع' }).click();
    await page.getByRole('button', { name: 'تحقق', exact: true }).click();
    const answer = async () => (await stored<{ typed: (string | undefined)[][] }>(page, 'quiz-solo-run'))!.typed[at][0];
    await expect.poll(answer).toBeDefined();
    const given = (await answer())!.split('\u001f');
    expect(given[0]).toBe(order[0]);
    expect(given).toHaveLength(order.length);
    await expect(page.getByLabel(`${num(Number(order[0]))} ${name(order[0])}، في مكانها`)).toBeVisible();
    await expect(page.getByText('لم تضعها')).toHaveCount(0);
  });
});

test.describe('«مجموعات الصحابة»', () => {
  test.use({ seed: { 'quiz-solo-settings': { list: { filters: { categories: 'mutashabeh' }, range: null, saved: false }, difficulty: 'medium', leaves: 3, length: 50 } } });

  test('the four caliphs are put in order as people: a tap shows the man\'s own page, and no line speaks of a surah', async ({ page }) => {
    await open(page, '/quiz/solo');
    await pickKinds(page, 'TARAJIM_GROUP');
    await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
    await turnTo(page, 'رتّب الخلفاء الراشدين كما تولّوا الخلافة');
    const shown = page.locator(':not([aria-hidden="true"] *)');
    await expect(page.getByText('اسحب الاسم إلى مكانه', { exact: false }).and(shown)).toBeVisible();
    await page.getByLabel(/^[٠-٩]+، عمر بن الخطاب/).and(shown).click();
    const card = page.getByRole('dialog');
    await expect(card.getByText('كنيته', { exact: false }).first()).toBeVisible();
    await expect(card.getByText('أبو حفص').first()).toBeVisible();
    await card.getByRole('button', { name: 'رجوع' }).click();
    await page.getByRole('button', { name: 'تحقق', exact: true }).click();
    await expect(page.getByText('اضغط أي اسم لترى بطاقته.').and(shown)).toBeVisible();
  });

  test('the hint shows the whole group, and no name in it leaves the question', async ({ page }) => {
    await open(page, '/quiz/solo');
    await pickKinds(page, 'TARAJIM_GROUP');
    await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
    await turnTo(page, 'من كان من العشرة المبشرين بالجنة؟ اختر كل ما يصح.');
    const shown = page.locator(':not([aria-hidden="true"] *)');
    await page.getByRole('button', { name: 'ابحث عن الجواب' }).and(shown).click();
    const hint = page.getByRole('dialog');
    await expect(hint.getByText(named('سعد بن أبي وقاص')).first()).toBeVisible();
    await expect(page.getByRole('link')).toHaveCount(0);
    await backToQuestion(page);
  });
});

// Juz 30's 37 surahs (owner, 2026-11-28 and 2026-12-15): the list is longer than the screen; a surah held at the bottom edge scrolls the list
// down to the last place. Owner, 2026-12-29: the list must also scroll with the finger, he could not see what came after الشمس.
test.describe('«رتّب سور الجزء» in a long juz', () => {
  test.use({ seed: { 'quiz-solo-settings': { list: { filters: { categories: 'mutashabeh' }, range: { from: 30, to: 30 }, saved: false }, difficulty: 'medium', leaves: 3, length: 50 } } });

  test('scrolls to its last surah and back, and a surah dragged by its grip, or held first, goes down past the screen to the last place', async ({ page }) => {
    await open(page, '/quiz/solo');
    await pickKinds(page, 'ORDER');
    await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
    await turnTo(page, `رتّب سور الجزء ${num(30)}`);
    const row = (surah: number) => page.getByLabel(new RegExp(`^${num(surah)}، `)).and(page.locator(':not([aria-hidden="true"] *)'));
    const lifted = (await row(78).getAttribute('aria-label'))!.split('، ')[1];
    const check = (await page.getByRole('button', { name: 'تحقق', exact: true }).boundingBox())!;
    const first = (await row(78).boundingBox())!;
    const endsAboveCheck = async (surah: number) => { const box = (await row(surah).boundingBox())!; return box.y > first.y - 1 && box.y + box.height <= check.y; };
    expect(await endsAboveCheck(114)).toBe(false);
    // The tabs' own swipe takes every finger from the browser's scroll, so the test moves the nearest box a finger may scroll.
    const scrollTo = (end: 'top' | 'bottom') => row(78).evaluate((from, end) => {
      for (let box = from.parentElement; box; box = box.parentElement) {
        if (/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight) { box.scrollTop = end === 'top' ? 0 : box.scrollHeight; return; }
      }
    }, end);
    await scrollTo('bottom');
    await expect.poll(() => endsAboveCheck(114)).toBe(true);
    await scrollTo('top');
    await expect.poll(() => endsAboveCheck(78)).toBe(true);
    await drag(page, row(78), { x: first.x + first.width / 2, y: check.y - 30 }, 6000);
    await expect(row(114)).toHaveAccessibleName(`${num(114)}، ${lifted}`);
    const grip = (surah: number) => row(surah).getByTestId('order-grip');
    const last = await middle(grip(114));
    const above = await middle(row(112));
    await drag(page, grip(114), { x: last.x, y: above.y }, 200, 0);
    await expect(row(112)).toHaveAccessibleName(`${num(112)}، ${lifted}`);
  });
});

test('a quiz card shares as a video drawn on canvas: its words, then the answer, inside the safe band, at the pace picked (owner, 2026-12-21)', async ({ page }) => {
  // One question on every run: a long ayah has no video, so a random question failed whenever it drew one.
  await open(page, '/quiz/science?id=quran&kind=MEANING&seed=7');
  await expect(page.getByRole('heading', { name: 'ما المعنى؟', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'شارك البطاقة' }).click();
  await page.getByRole('button', { name: 'شارك كفيديو' }).click();
  await expect(page.getByRole('progressbar', { name: 'صنع الفيديو' })).toBeVisible({ timeout: 15_000 });
  const first = await quizFilmed(page);
  expect(first.read.askedBody.length).toBeGreaterThan(0);
  expect(first.read.askedBody).toEqual(first.read.wantAsked);
  expect(first.read.answeredBody).toEqual(first.read.wantAnswered);
  expect(first.read.ask).toEqual(first.read.wantAsk);
  expect(first.read.choices).toEqual(first.read.wantChoices);
  for (const state of [first.asked, first.answered]) {
    for (const piece of state) {
      const row = piece.bottom > first.safe.beside.top ? first.safe.beside : first.safe;
      expect(piece.left).toBeGreaterThanOrEqual(row.left - 0.5);
      expect(piece.right).toBeLessThanOrEqual(row.right + 0.5);
      expect(piece.top).toBeGreaterThanOrEqual(first.under - 0.5);
      expect(piece.bottom).toBeLessThanOrEqual(first.safe.bottom + 0.5);
    }
  }
  for (const speed of [1.25, 1.5, 2]) {
    await page.getByRole('button', { name: /^سرعة الفيديو/ }).click();
    await expect(page.getByRole('button', { name: `سرعة الفيديو ${num(speed)}×` })).toBeVisible();
  }
  await expect.poll(async () => (await quizFilmed(page)).speed).toBe(2);
  await expect(page.getByRole('button', { name: 'شارك الفيديو' })).toBeVisible({ timeout: 30_000 });
});

type Piece = { left: number; right: number; top: number; bottom: number };
type Read = { ask: string[]; wantAsk: string[]; choices: string[]; wantChoices: string[]; askedBody: string[]; wantAsked: string[]; answeredBody: string[]; wantAnswered: string[] };
type QuizFilmed = { speed: number; read: Read; asked: Piece[]; answered: Piece[]; under: number; safe: { left: number; right: number; top: number; bottom: number; beside: { top: number; left: number; right: number } } };

// The words drawn in each state, read right to left and line by line, against the question's own words: the answer fills
// the blank in its place (review of #1699, as #1698 checks the hadith video).
async function quizFilmed(page: Page): Promise<QuizFilmed> {
  await expect.poll(() => page.frames().length).toBeGreaterThan(1);
  const recorder = page.frames().find(frame => frame !== page.mainFrame())!;
  await expect.poll(() => recorder.evaluate(() => typeof (window as unknown as { scene?: unknown }).scene), { timeout: 20_000 }).toBe('object');
  return recorder.evaluate((): QuizFilmed => {
    type Drawn = { kind: string; text?: string; x: number; y: number; w: number; h?: number; size?: number };
    type Word = { text: string; br?: boolean };
    type Film = { ask: Word[]; body: Word[]; choices: Word[][]; right: number; gap?: { at: number; before: string; after: string; box: boolean } };
    const live = window as unknown as { TOP: number; INPUT: { speed: number; safe: QuizFilmed['safe']; film: Film }; scene: { A: Record<string, Drawn>; B: Record<string, Drawn> } };
    const { film } = live.INPUT;
    const box = (piece: Drawn): Piece => ({ left: piece.x - piece.w / 2, right: piece.x + piece.w / 2, top: piece.y - (piece.h ?? piece.size ?? 0) / 2, bottom: piece.y + (piece.h ?? piece.size ?? 0) / 2 });
    const written = (state: Record<string, Drawn>) => Object.values(state).filter(piece => piece.kind === 'text' || piece.kind === 'source').map(box);
    const reading = (state: Record<string, Drawn>, ids: RegExp) => Object.entries(state).filter(([id, piece]) => ids.test(id) && piece.kind === 'text' && piece.text)
      .map(([, piece]) => piece).sort((a, b) => Math.round(a.y) - Math.round(b.y) || b.x - a.x).map(piece => piece.text!);
    const words = (list: Word[]) => list.filter(word => !word.br).map(word => word.text);
    const body = film.body.filter(word => !word.br);
    const at = film.gap ? body.indexOf(film.body[film.gap.at]) : -1;
    const answer = words(film.choices[film.right]);
    const asked = words(film.body).map((text, i) => (i === at && film.gap!.box ? '؟' : text));
    const answered = at < 0 ? words(film.body) : [...words(film.body).slice(0, at), ...[film.gap!.before].filter(Boolean), ...answer, ...[film.gap!.after].filter(Boolean), ...words(film.body).slice(at + 1)];
    const choice = (i: number) => (i === film.right ? reading(live.scene.A, /^r\d+$/).join(' ') : live.scene.A[`label${i}`]?.text ?? '');
    return {
      speed: live.INPUT.speed, safe: live.INPUT.safe, under: live.TOP,
      read: {
        ask: reading(live.scene.A, /^q\d+$/), wantAsk: words(film.ask),
        choices: film.choices.map((_, i) => choice(i)), wantChoices: film.choices.map(one => words(one).join(' ')),
        askedBody: reading(live.scene.A, /^(w\d+|gap|slotMark)$/), wantAsked: asked,
        answeredBody: reading(live.scene.B, film.gap ? /^(w\d+|glue[AB]|r\d+)$/ : /^w\d+$/), wantAnswered: answered,
      },
      // The words, not the outlines: a choice's edge may pass beside the platforms' buttons, its text may not.
      asked: written(live.scene.A), answered: written(live.scene.B),
    };
  });
}

/** Where each part `find` names sits, drawn frame by frame from the moment «تحقق» is tapped until `ms` later. */
async function filmed(page: Page, find: string, ms: number) {
  await page.evaluate(({ find, ms }) => {
    const film: number[][] = [];
    (window as unknown as { film: number[][] }).film = film;
    let since = 0;
    const look = (now: number) => {
      const seen = [...document.querySelectorAll(find)].map(each => (each.firstElementChild ?? each).getBoundingClientRect().top);
      if (seen.length) { since ||= now; film.push(seen); }
      if (!since || now - since < ms) requestAnimationFrame(look);
      else (window as unknown as { filmDone: boolean }).filmDone = true;
    };
    requestAnimationFrame(look);
  }, { find, ms });
  await page.getByRole('button', { name: 'تحقق', exact: true }).click();
  await page.waitForFunction(() => (window as unknown as { filmDone?: boolean }).filmDone, undefined, { timeout: 15_000 });
  return page.evaluate(() => (window as unknown as { film: number[][] }).film);
}
const CHECKED_ROWS = 'button[aria-label*="، وضعت "], button[aria-label$="، في مكانها"]';
const rising = (tops: number[]) => tops.every((top, i) => i === 0 || top > tops[i - 1]);

test('«رتّب السور»: after «تحقق» the rows start in the reader\'s own order and slide to the right one (owner, 2026-12-22)', async ({ page }) => {
  await open(page, '/quiz/found?kind=ORDER&at=0');
  await expect(page.getByRole('button', { name: 'تحقق', exact: true })).toBeVisible();
  const film = await filmed(page, CHECKED_ROWS, 2500);
  // The list never starts in the right order, so an untouched one always has a row to move.
  expect(rising(film[0])).toBe(false);
  expect(rising(film[film.length - 1])).toBe(true);
});

test('«أكمل النسب»: the name lands in a blank wide enough for any choice, so no word of the line moves (owner, 2026-12-22)', async ({ page }) => {
  await open(page, '/quiz/found?kind=TARAJIM_NASAB_FILL&at=0');
  const line = page.getByLabel(/^النسب: /);
  const words = () => line.evaluate(each => [...each.children].map(child => { const box = child.getBoundingClientRect(); return [box.left, box.top, box.width].map(Math.round); }));
  await expect(line).toHaveAccessibleName(/فراغ/);
  const before = await words();
  await page.getByRole('button', { name: 'أظهر الجواب' }).click();
  await expect(line).not.toHaveAccessibleName(/فراغ/);
  expect(await words()).toEqual(before);
});

test.describe('the band over an ayah\'s asked words', () => {
  test.use({ seed: { 'quiz-solo-settings': { list: { filters: { categories: 'mutashabeh' }, range: { from: 30, to: 30 }, saved: false }, difficulty: 'medium', leaves: 3, length: 5 } } });
  const shares = (page: Page) => page.getByTestId('swept-band').evaluateAll(bands => bands.map(band => {
    const box = band.getBoundingClientRect();
    return { here: box.right > 0 && box.right <= innerWidth, share: box.width / band.parentElement!.getBoundingClientRect().width };
  }));

  test('sweeps in once its question is on the screen, not while it waits beside the shown one (owner, 2026-12-22)', async ({ page }) => {
    await open(page, '/quiz/solo');
    await pickKinds(page, 'MEANING');
    await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
    const drawn = async () => { const all = await shares(page); return all.some(band => band.here) && all.filter(band => band.here).every(band => band.share > 0.99); };
    await expect.poll(drawn).toBe(true);
    await expect.poll(async () => (await shares(page)).filter(band => !band.here).length).toBeGreaterThan(0);
    expect((await shares(page)).filter(band => !band.here).every(band => band.share < 0.01)).toBe(true);
    await swipePager(page, 1);
    await expect.poll(drawn).toBe(true);
  });

  test('is there from the first draw under Reduce Motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await open(page, '/quiz/found?kind=MEANING&at=0');
    await expect(page.getByTestId('swept-band').first()).toBeVisible();
    expect((await shares(page)).every(band => band.share > 0.99)).toBe(true);
  });
});

test('a new quiz asks before it takes the place of one with answers, on the setup page and on a science page', async ({ page }) => {
  await open(page, '/quiz/solo');
  await pickKinds(page, 'BRANCHES');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect(page).toHaveURL(/\/quiz\/play/);
  await writeBlank(page, leaf(0), 'شيء');
  await expect.poll(async () => JSON.stringify(await stored(page, 'quiz-solo-run'))).toContain('شيء');
  const asked = page.getByRole('heading', { name: 'لديك اختبار لم تُنهه' });

  await open(page, '/quiz/solo');
  await pickKinds(page, 'BRANCHES');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect(asked).toBeVisible();
  await page.getByRole('button', { name: 'أبقه', exact: true }).last().click();
  await expect(asked).toBeHidden();
  expect(JSON.stringify(await stored(page, 'quiz-solo-run'))).toContain('شيء');

  await open(page, '/quiz/science?id=quran');
  await page.getByRole('button', { name: 'خمسة أسئلة منه' }).click();
  await expect(asked).toBeVisible();
  await page.getByRole('button', { name: 'ابدأ الجديد', exact: true }).click();
  await expect(page).toHaveURL(/\/quiz\/play/);
  await expect.poll(async () => JSON.stringify(await stored(page, 'quiz-solo-run'))).not.toContain('شيء');
});

// Owner, 2026-12-30: a swipe turned the question only from its words, not from the empty part under them or beside the bar's buttons.
test('the whole page of a running quiz lies in the pager, down to the gaps of the bar', async ({ page }) => {
  await open(page, '/quiz/solo');
  await pickKinds(page, 'BRANCHES');
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect(page).toHaveURL(/\/quiz\/play/);
  const next = page.getByRole('button', { name: 'التالي' });
  const film = page.getByRole('button', { name: 'شارك السؤال كفيديو' });
  await expect(next).toBeVisible();
  const [a, b] = [(await next.boundingBox())!, (await film.boundingBox())!];
  const outside = await page.evaluate(points => points.filter(([x, y]) => {
    let at = document.elementFromPoint(x, y);
    while (at && !getComputedStyle(at).scrollSnapType.startsWith('x')) at = at.parentElement;
    return !at;
  }), [[(a.x + a.width + b.x) / 2, a.y + a.height / 2], [a.x + a.width / 2, a.y - 20], [a.x + a.width / 2, a.y + a.height + 4]]);
  expect(outside).toEqual([]);
});
