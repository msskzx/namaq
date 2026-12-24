import { expect, open, test } from './fixtures';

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
