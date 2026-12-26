import { expect, open, test } from './fixtures';

// An iPad fills its width with one column, and a whole card fits the screen both ways (owner, 2026-12-26).
test.describe('an iPad lying down', () => {
  test.use({ viewport: { width: 1180, height: 820 } });

  test('opens the sections from the side list, and gives the mushaf the whole screen', async ({ page }) => {
    await open(page, '/');
    const row = (name: string) => page.getByRole('tablist').getByRole('tab', { name, exact: true });
    await row('الاختبارات').click();
    await expect(page).toHaveURL(/\/quizzes$/);
    await expect(row('الاختبارات')).toHaveAttribute('aria-selected', 'true');
    await row('القرآن').click();
    await expect(page).toHaveURL(/\/quran$/);
    await open(page, '/read');
    await expect(row('الاختبارات')).not.toBeInViewport();
  });
});

for (const [way, viewport] of [['lying down', { width: 1180, height: 820 }], ['standing', { width: 820, height: 1180 }]] as const) {
  test.describe(`an iPad ${way}`, () => {
    test.use({ viewport });
    test('shows a playing hadith whole, from its title to its buttons', async ({ page }) => {
      // The day picks the hadiths of the feed, and on this one the hadith from Muslim is told by its speakers near the top.
      await page.clock.setFixedTime(new Date('2026-12-26T12:00:00Z'));
      await open(page, '/');
      const title = page.getByRole('heading', { name: 'من صحيح مسلم' }).first();
      await expect(title).toBeAttached();
      const share = page.getByRole('button', { name: /^شارك/ });
      const from = (await title.boundingBox())!.y;
      const ends = (await share.all()).map(async button => (await button.boundingBox())?.y ?? 0);
      const end = Math.min(...(await Promise.all(ends)).filter(y => y > from));
      const bars = viewport.width > viewport.height ? 60 : 140;
      expect(end + 44 - from).toBeLessThan(viewport.height - bars);
    });
  });
}
