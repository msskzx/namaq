import { choiceKind } from '../../shared/quiz/kinds';
import { kindQuestions } from '../../shared/quiz/questionSearch';
import { PROPHET_AGENT } from '../../shared/hadith';
import { battleChapter } from '../../shared/stories/chapterBattles';
import { BATTLES, openContent } from '../phoneContent';
import { expect, open, test } from './fixtures';

test.beforeAll(async () => { await openContent(); });

test('a drawn question asks without its answer, and draws the answer once it is shown', async ({ page }) => {
  for (const [kind, asked] of [['TARAJIM_TIE', /^ما صلة/], ['TARAJIM_NASAB', /^أين يلتقي نسب/], ['TARAJIM_LAQAB', /^بمَ لُقّب/]] as const) {
    await open(page, `/quiz/found?kind=${kind}&at=0`);
    await expect(page.getByText(asked).first()).toBeVisible();
    const mark = page.getByText('؟', { exact: true });
    await expect(mark).toHaveCount(1);
    await page.getByRole('button', { name: 'أظهر الجواب' }).last().click();
    await expect(mark).toHaveCount(0);
  }
});

// The ring of a wife of the Prophet ﷺ says «أم المؤمنين», which is the answer (review of #1848).
test('a tie question draws the names alone, and the titles come with the answer', async ({ page }) => {
  const at = kindQuestions(choiceKind('TARAJIM_TIE')!).findIndex(({ drawing, correctAnswer }) => drawing?.kind === 'tie' && drawing.people.includes(PROPHET_AGENT) && correctAnswer === 'زوجته');
  await open(page, `/quiz/found?kind=TARAJIM_TIE&at=${at}`);
  await expect(page.getByText('؟', { exact: true })).toHaveCount(1);
  const titles = page.getByTestId('title-seal');
  await expect(titles).toHaveCount(0);
  await page.getByRole('button', { name: 'أظهر الجواب' }).last().click();
  await expect(titles).toHaveCount(2);
});

test('a battle shown as a hint does not lead out of the quiz to its stories', async ({ page }) => {
  const all = kindQuestions(choiceKind('ATLAS_WHERE')!);
  const at = all.findIndex(({ look }) => look?.view === 'battle' && battleChapter(look.slug));
  const { look } = all[at];
  const { name } = BATTLES.find(battle => look?.view === 'battle' && battle.slug === look.slug)!;
  await open(page, `/quiz/found?kind=ATLAS_WHERE&at=${at}`);
  await page.getByRole('button', { name: 'تلميح' }).last().click();
  await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  await expect(page.getByText(`قصص ${name}`, { exact: true })).toHaveCount(0);
});
