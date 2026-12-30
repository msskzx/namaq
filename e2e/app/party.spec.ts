import { openContent } from '../phoneContent';
import type { Locator, Page } from '@playwright/test';
import { askedInMushafOrder } from '../../shared/quiz/score';
import { digitsOf, num } from '../../shared/quran/arabicNumber';
import { branchNodes, givenAnswer } from '../../shared/quiz/branchAnswers';
import { backToQuestion, expect, firstBoxes, open, test, writeBlank, named } from './fixtures';
import { PartyServer } from './partyServer';

test.beforeAll(async () => { await openContent(); });

/** Whether the element is on screen and the topmost thing at its middle, so no sheet or bar covers it. */
async function uncovered(target: Locator) {
  await expect(target).toBeInViewport();
  return target.evaluate(element => {
    const box = element.getBoundingClientRect();
    const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return !!top && element.contains(top);
  });
}

/** Each asked leaf's first box (recite mode's boxes, owner 2026-11-19). */
const leaves = (page: Page) => firstBoxes(page, 'الطرف \\S+');

test('a party quiz: host and guest join, answer each question and see the final ranking', async ({ page, browser, errors }) => {
  test.setTimeout(90_000);
  const server = new PartyServer();
  await server.attach(page.context());
  const guestContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ar' });
  await guestContext.addInitScript(() => localStorage.setItem('interests-asked', '1'));
  await server.attach(guestContext);
  const guest = await guestContext.newPage();
  guest.on('pageerror', error => errors.push(`guest pageerror: ${error.message}`));
  guest.on('console', message => { if (message.type() === 'error') errors.push(`guest console: ${message.text()}`); });

  await open(page, '/quiz/party');
  await page.getByLabel('اسمك').fill('المضيف');
  await page.getByRole('button', { name: 'ابدأ', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/quiz/party/${server.code}`));
  // Release 1 shares no website link (owner, 2026-12-07): the invite is the number a guest types.
  await page.evaluate(() => { navigator.share = async data => { document.body.dataset.shared = JSON.stringify(data); }; });
  await page.getByRole('button', { name: 'شارك الرقم' }).click();
  await expect.poll(() => page.evaluate(() => document.body.dataset.shared ?? '')).toContain(digitsOf(server.code));
  expect(await page.evaluate(() => document.body.dataset.shared)).not.toMatch(/https?:/);

  await open(guest, '/quiz/party');
  await guest.getByLabel('رقم الاختبار').fill(server.code);
  await guest.getByRole('button', { name: 'انضم', exact: true }).click();
  // The room asks for a name in a box that takes the focus; the start page's own name box stays behind it.
  await expect(guest).toHaveURL(new RegExp(`/quiz/party/${server.code}`));
  await expect(guest.getByLabel('اسمك').last()).toBeFocused();
  await guest.keyboard.type('الضيف');
  await guest.keyboard.press('Enter');
  await guest.getByRole('button', { name: 'أنا مستعد' }).click();
  await expect(page.getByText('الضيف')).toBeVisible();

  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect.poll(() => server.hostSentQuestions).toBe(true);
  const total = server.state!.settings.length;
  for (let index = 0; index < total; index++) {
    await expect(leaves(page).first()).toBeVisible();
    await expect.poll(() => server.state?.current).toBe(index);
    const question = server.question!;
    const nodes = branchNodes(question.tree!);
    const right = askedInMushafOrder({ tree: question.tree!, asked: question.asked! }).map(node => givenAnswer(nodes[node]));
    for (const [i, answer] of right.entries()) await writeBlank(page, `الطرف ${num(i + 1)}`, answer);
    // «تلميح» | «أرسل» in the card's strip, as in a solo quiz (UX audit fix 5, owner 2026-12-13).
    await page.getByRole('toolbar', { name: 'أدوات السؤال' }).getByRole('button', { name: 'أرسل', exact: true }).click();
    await writeBlank(guest, 'الطرف ١', 'كلام خطأ');
    await guest.getByRole('button', { name: 'أرسل', exact: true }).click();
    await expect(page.getByText(`${num(right.length)} من ${num(right.length)} أطراف`)).toBeVisible();
    await expect(guest.getByText(new RegExp(`^٠ من ${num(right.length)} أطراف$`))).toBeVisible();
    await page.getByRole('button', { name: index === total - 1 ? 'الترتيب النهائي' : 'السؤال التالي' }).click();
  }
  await expect(page.getByRole('button', { name: 'اختبار آخر بالفريق نفسه' })).toBeVisible();
  const [first] = [...server.state!.players].sort((a, b) => b.score - a.score);
  expect(first.name).toBe('المضيف');
  await guestContext.close();
});

test('a party of recited ayat: each player writes the ayah with the pen, and the party grades the words', async ({ page, browser, errors }) => {
  test.setTimeout(90_000);
  const server = new PartyServer('recite');
  await server.attach(page.context());
  const guestContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ar' });
  await guestContext.addInitScript(() => localStorage.setItem('interests-asked', '1'));
  await server.attach(guestContext);
  const guest = await guestContext.newPage();
  guest.on('pageerror', error => errors.push(`guest pageerror: ${error.message}`));

  await open(page, '/quiz/party');
  await page.getByLabel('اسمك').fill('المضيف');
  await page.getByRole('button', { name: 'ابدأ', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/quiz/party/${server.code}`));
  await open(guest, `/quiz/party/${server.code}`);
  await expect(guest.getByLabel('اسمك').last()).toBeFocused();
  await guest.keyboard.type('الضيف');
  await guest.keyboard.press('Enter');
  await guest.getByRole('button', { name: 'أنا مستعد' }).click();
  await expect(page.getByText('الضيف')).toBeVisible();
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();

  await expect.poll(() => server.question?.write).toBeTruthy();
  for (let index = 0; index < server.state!.questions.length; index++) {
    await expect.poll(() => server.state?.current).toBe(index);
    const { words, asked } = server.question!.write as { words: string[]; asked: number[] };
    const bar = page.getByLabel('أدوات التسميع');
    // The pen is on for all, and the next ayah waits for everyone.
    await expect(bar.getByRole('button', { name: 'أوقف الكتابة' })).toBeDisabled();
    await expect(bar.getByRole('button', { name: 'أظهر الآية التالية' })).toHaveCount(0);
    for (const at of asked) await page.getByLabel('اكتب الكلمة').fill(`${words[at]} `);
    for (const _ of asked) await guest.getByLabel('اكتب الكلمة').fill('كلام ');
    await expect(page.getByText(`${num(asked.length)} من ${num(asked.length)} كلمات`)).toBeVisible();
    await expect(guest.getByText(`٠ من ${num(asked.length)} كلمات`)).toBeVisible();
    await page.getByRole('button', { name: index === server.state!.questions.length - 1 ? 'الترتيب النهائي' : 'السؤال التالي' }).click();
  }
  await expect(page.getByRole('button', { name: 'اختبار آخر بالفريق نفسه' })).toBeVisible();
  await guestContext.close();
});

test('a party question looked up: the look opens the graph, a right answer after it earns half, and who looked shows at the reveal', async ({ page, browser, errors }) => {
  test.setTimeout(90_000);
  const server = new PartyServer('ties');
  await server.attach(page.context());
  const guestContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ar' });
  await guestContext.addInitScript(() => localStorage.setItem('interests-asked', '1'));
  await server.attach(guestContext);
  const guest = await guestContext.newPage();
  guest.on('pageerror', error => errors.push(`guest pageerror: ${error.message}`));

  await open(page, '/quiz/party');
  await page.getByLabel('اسمك').fill('المضيف');
  await page.getByRole('button', { name: 'ابدأ', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/quiz/party/${server.code}`));
  await open(guest, `/quiz/party/${server.code}`);
  await expect(guest.getByLabel('اسمك').last()).toBeFocused();
  await guest.keyboard.type('الضيف');
  await guest.keyboard.press('Enter');
  await guest.getByRole('button', { name: 'أنا مستعد' }).click();
  await expect(page.getByText('الضيف')).toBeVisible();
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();

  // The host looks it up: al-Zubayr's ties round him, his mother among them, and the look is counted at once.
  await page.getByRole('button', { name: 'ابحث عن الجواب' }).click();
  await expect(page.getByRole('heading', { name: named('الزبير بن العوام') }).first()).toBeVisible();
  await expect.poll(() => server.state?.looked).toEqual({ [server.state!.hostId]: true });
  // The look-up sheet keeps the clock in sight (owner, 2026-11-19): nothing covers its middle.
  await expect(uncovered(page.getByRole('dialog').getByLabel('الوقت المتبقي'))).resolves.toBe(true);
  await backToQuestion(page);
  await expect(page.getByText(/^بحثتَ عنه/)).toBeVisible();
  await page.getByRole('button', { name: 'أمه', exact: true }).click();
  await guest.getByRole('button', { name: 'أمه', exact: true }).click();

  // Both right: the guest who knew gets ten, the host who looked five, and the host's magnifier shows now.
  await expect(page.getByText('+٥')).toBeVisible();
  await expect(page.getByText('+١٠')).toBeVisible();
  await expect(guest.getByLabel('بحث عن الجواب').filter({ visible: true })).toHaveCount(1);
  // Under the answer, only the place that holds it: the tie as the book says it, not al-Zubayr's whole page (owner, 2026-12-15).
  await expect(guest.getByText(named('ولدت صفية', false)).first()).toBeVisible();
  await expect(guest.getByRole('heading', { name: named('الزبير بن العوام') })).toHaveCount(0);
  // «افتح» opens his whole page for whoever wants it.
  await guest.getByRole('button', { name: 'افتح مصدر الجواب' }).click();
  await expect(guest.getByRole('dialog').getByRole('heading', { name: named('الزبير بن العوام') }).first()).toBeVisible();
  expect(server.state!.players.map(player => player.score)).toEqual([5, 10]);
  await guestContext.close();
});

test('a party player who ends mid-question is asked first, and «اخرج» leaves the party', async ({ page, browser, errors }) => {
  test.setTimeout(90_000);
  const server = new PartyServer('ties');
  await server.attach(page.context());
  const guestContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ar' });
  await guestContext.addInitScript(() => localStorage.setItem('interests-asked', '1'));
  await server.attach(guestContext);
  const guest = await guestContext.newPage();
  guest.on('pageerror', error => errors.push(`guest pageerror: ${error.message}`));

  await open(page, '/quiz/party');
  await page.getByLabel('اسمك').fill('المضيف');
  await page.getByRole('button', { name: 'ابدأ', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/quiz/party/${server.code}`));
  await open(guest, `/quiz/party/${server.code}`);
  await expect(guest.getByLabel('اسمك').last()).toBeFocused();
  await guest.keyboard.type('الضيف');
  await guest.keyboard.press('Enter');
  await guest.getByRole('button', { name: 'أنا مستعد' }).click();
  await expect(page.getByText('الضيف')).toBeVisible();
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect(page.getByRole('button', { name: 'ابحث عن الجواب' })).toBeVisible();

  await expect(page.getByRole('button', { name: 'رجوع', exact: true }).filter({ visible: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'إنهاء', exact: true }).click();
  const asked = page.getByRole('heading', { name: 'هل تريد الخروج؟' });
  await expect(asked).toBeVisible();
  if (process.env.E2E_SHOTS) { await page.emulateMedia({ colorScheme: 'dark' }); await page.waitForTimeout(500); await page.screenshot({ path: `${process.env.E2E_SHOTS}/party-leave.png` }); }
  await page.getByRole('button', { name: 'ابقَ', exact: true }).first().click();
  await expect(asked).toBeHidden();
  expect(server.state?.players).toHaveLength(2);

  await page.getByRole('button', { name: 'إنهاء', exact: true }).click();
  await page.getByRole('button', { name: 'اخرج', exact: true }).click();
  await expect.poll(() => server.state?.players.length).toBe(1);
  await expect(page).toHaveURL(/\/quiz\/party$/);
  await guestContext.close();
});

test('a party player may send no answer, and the reveal says so', async ({ page, browser, errors }) => {
  test.setTimeout(90_000);
  const server = new PartyServer('ties');
  await server.attach(page.context());
  const guestContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ar' });
  await guestContext.addInitScript(() => localStorage.setItem('interests-asked', '1'));
  await server.attach(guestContext);
  const guest = await guestContext.newPage();
  guest.on('pageerror', error => errors.push(`guest pageerror: ${error.message}`));

  await open(page, '/quiz/party');
  await page.getByLabel('اسمك').fill('المضيف');
  await page.getByRole('button', { name: 'ابدأ', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/quiz/party/${server.code}`));
  await open(guest, `/quiz/party/${server.code}`);
  await expect(guest.getByLabel('اسمك').last()).toBeFocused();
  await guest.keyboard.type('الضيف');
  await guest.keyboard.press('Enter');
  await guest.getByRole('button', { name: 'أنا مستعد' }).click();
  await expect(page.getByText('الضيف')).toBeVisible();
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();

  await guest.getByRole('button', { name: 'أرسل بلا إجابة' }).click();
  await page.getByRole('button', { name: 'أمه', exact: true }).click();
  await expect(guest.getByText('لم تجب.')).toBeVisible();
  await guestContext.close();
});

// Owner, 2026-12-07: every kind in every mode; «أين كانت؟» in a party is answered by the tapped place, sent as a choice.
test('a party asks «أين كانت؟» on the map: the host alone waits for players, and a tapped place is the answer', async ({ page, browser, errors }) => {
  test.setTimeout(90_000);
  const server = new PartyServer('atlas');
  await server.attach(page.context());
  await open(page, '/quiz/party');
  await page.getByLabel('اسمك').fill('المضيف');
  await page.getByRole('button', { name: 'ابدأ', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/quiz/party/${server.code}`));
  await expect(page.getByText('في انتظار اللاعبين')).toBeVisible();
  await expect(page.getByText(/^استعد /)).toHaveCount(0);
  await page.getByRole('checkbox', { name: 'أين كانت؟', exact: true }).click();
  await page.getByRole('checkbox', { name: 'أكمل المتشابهات', exact: true }).click();
  await expect.poll(() => server.state?.settings.topics).toEqual(['ATLAS_WHERE']);

  const guestContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ar' });
  await guestContext.addInitScript(() => localStorage.setItem('interests-asked', '1'));
  await server.attach(guestContext);
  const guest = await guestContext.newPage();
  guest.on('pageerror', error => errors.push(`guest pageerror: ${error.message}`));
  await open(guest, `/quiz/party/${server.code}`);
  await expect(guest.getByLabel('اسمك').last()).toBeFocused();
  await guest.keyboard.type('الضيف');
  await guest.keyboard.press('Enter');
  await guest.getByRole('button', { name: 'أنا مستعد' }).click();
  await expect(page.getByText(/^استعد ١ من ١/)).toBeVisible();
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();

  const pins = guest.getByRole('button', { name: /^موضع [٠-٩]+$/ });
  await expect(pins.first()).toBeVisible();
  await pins.first().click();
  await guest.getByRole('button', { name: 'تحقق', exact: true }).click();
  const places = (server.question!.choices as { value: string }[]).map(choice => choice.value);
  await expect.poll(() => Object.values(server.state?.answers ?? {}).map(answer => String(answer))).toEqual([expect.stringMatching(new RegExp(`^(${places.join('|')})$`))]);
  await guestContext.close();
});

test('an answer given while the party reconnects is kept and sent when it is back, and the host cannot go on meanwhile', async ({ page }) => {
  test.setTimeout(60_000);
  const shoot = async (name: string) => {
    if (!process.env.E2E_SHOTS) return;
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${process.env.E2E_SHOTS}/${name}.png` });
  };
  const server = new PartyServer('ties');
  await server.attach(page.context());
  await open(page, '/quiz/party');
  await page.getByLabel('اسمك').fill('المضيف');
  await page.getByRole('button', { name: 'ابدأ', exact: true }).click();
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  await expect(page.getByRole('button', { name: 'أمه', exact: true })).toBeVisible();

  server.lose();
  await expect(page.getByText('يعيد الاتصال…')).toBeVisible();
  await page.getByRole('button', { name: 'أمه', exact: true }).click();
  await expect(page.getByText('حُفظت إجابتك، وتُرسل حين يعود الاتصال.')).toBeVisible();
  await shoot('party-kept');
  expect(server.state!.answers).toEqual({});

  // The choices never come back between the kept answer and the result, however slow the line.
  await page.evaluate(() => {
    const seen = window as unknown as { choicesBack: boolean };
    seen.choicesBack = false;
    new MutationObserver(() => { if ([...document.querySelectorAll('[role="button"]')].some(each => each.textContent === 'أرسل بلا إجابة')) seen.choicesBack = true; })
      .observe(document.body, { childList: true, subtree: true });
  });
  server.delay = 200;
  server.find();
  await expect(page.getByText('إجابة صحيحة')).toBeVisible({ timeout: 20_000 });
  expect(await page.evaluate(() => (window as unknown as { choicesBack: boolean }).choicesBack)).toBe(false);
  expect(server.submits).toHaveLength(1);
  server.delay = 0;
  await expect(page.getByRole('button', { name: 'أمه، صحيح', exact: true })).toBeVisible();

  server.lose();
  await expect(page.getByRole('button', { name: 'الترتيب النهائي' })).toBeDisabled();
  await shoot('party-away');
  server.find();
  await expect(page.getByRole('button', { name: 'الترتيب النهائي' })).toBeEnabled({ timeout: 20_000 });
});

test('two answers that cross on the way are each sent once, with no error over the result', async ({ page, browser, errors }) => {
  test.setTimeout(90_000);
  const server = new PartyServer('ties');
  await server.attach(page.context());
  const guestContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: 'ar' });
  await guestContext.addInitScript(() => localStorage.setItem('interests-asked', '1'));
  await server.attach(guestContext);
  const guest = await guestContext.newPage();
  guest.on('pageerror', error => errors.push(`guest pageerror: ${error.message}`));

  await open(page, '/quiz/party');
  await page.getByLabel('اسمك').fill('المضيف');
  await page.getByRole('button', { name: 'ابدأ', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/quiz/party/${server.code}`));
  await open(guest, `/quiz/party/${server.code}`);
  await expect(guest.getByLabel('اسمك').last()).toBeFocused();
  await guest.keyboard.type('الضيف');
  await guest.keyboard.press('Enter');
  await guest.getByRole('button', { name: 'أنا مستعد' }).click();
  await expect(page.getByText('الضيف')).toBeVisible();
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  const [hosts, guests] = [page, guest].map(each => each.getByRole('button', { name: 'أمه', exact: true }));
  await expect(hosts).toBeVisible();
  await expect(guests).toBeVisible();

  server.delay = 400;
  await guests.click();
  await hosts.click();
  await expect(page.getByText('إجابة صحيحة')).toBeVisible();
  await page.waitForTimeout(3 * server.delay); // a second answer and its error would be back by then
  await expect(page.getByText('لا يمكن هذا الآن.')).toHaveCount(0);
  expect(server.submits).toHaveLength(2);
  await guestContext.close();
});
