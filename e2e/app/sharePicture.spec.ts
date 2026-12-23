import type { Page } from '@playwright/test';
import { expect, open, test } from './fixtures';

// The picture is drawn off the page only until it is captured, so its words are kept as they appear.
async function sharedText(page: Page, label: string) {
  await page.evaluate(() => {
    const seen: string[] = [];
    (window as unknown as { pictureText: string[] }).pictureText = seen;
    new MutationObserver(() => {
      const text = document.querySelector<HTMLElement>('[data-testid="share-picture"]')?.innerText;
      if (text) seen.push(text);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  });
  await page.getByRole('button', { name: label, exact: true }).first().click();
  await expect(page.getByRole('button', { name: 'شارك كصورة' })).toBeEnabled({ timeout: 20_000 });
  return page.evaluate(() => (window as unknown as { pictureText: string[] }).pictureText.join('\n'));
}

// Nothing in a picture can be tapped, so the band over an ayah names its place without «اقرأ».
test('a shared oath names its ayah and leaves out «اقرأ»', async ({ page }) => {
  await open(page, '/oaths');
  const band = page.getByTestId('ayah-place').first();
  await expect(band).toContainText('اقرأ');
  const place = (await band.getByRole('heading').innerText()).trim();
  const text = await sharedText(page, `شارك ${place}`);
  expect(text).toContain(place);
  expect(text).not.toContain('اقرأ');
});
