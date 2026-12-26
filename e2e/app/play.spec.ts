import type { Page } from '@playwright/test';
import { LETTER_SAYS, LETTERS, shapeOf } from '../../shared/play/letters';
import { expect, open, test } from './fixtures';

const HOLE = { x: 220, y: 746 };

async function listen(page: Page) {
  await page.addInitScript(() => {
    const said: string[] = [];
    Object.assign(window, { said });
    window.speechSynthesis.cancel = () => {};
    window.speechSynthesis.speak = spoken => { said.push(spoken.text); setTimeout(() => spoken.onend?.({} as SpeechSynthesisEvent), 300); };
  });
  return (words: string) => expect.poll(() => page.evaluate(() => (window as unknown as { said: string[] }).said.at(-1)), { timeout: 20_000 }).toBe(words);
}

test('a child digs, drags the stone in and covers it, then the palm grows with no touch and gives its dates', async ({ page }) => {
  const heard = await listen(page);
  const rub = async () => {
    await page.mouse.move(HOLE.x - 100, HOLE.y);
    await page.mouse.down();
    for (let i = 0; i < 6; i++) await page.mouse.move(HOLE.x + (i % 2 ? -100 : 100), HOLE.y + i * 3, { steps: 8 });
    await page.mouse.up();
  };
  await open(page, '/play?game=plant');
  await heard('احْفِرِ الأَرْض');
  await rub();
  await heard('ضَعِ النَّوَاةَ فِي الحُفْرَة');
  await page.mouse.move(326, 858);
  await page.mouse.down();
  await page.mouse.move(HOLE.x, HOLE.y, { steps: 8 });
  await page.mouse.up();
  await heard('غَطِّهَا بِالتُّرَاب');
  await rub();
  await heard('اقْطِفِ التَّمْر');
  const dates = page.getByRole('button', { name: 'تمرة', exact: true });
  while (await dates.count()) {
    const left = await dates.count();
    await dates.first().click();
    await expect(dates).toHaveCount(left - 1);
  }
  await heard('الحَمْدُ لِلَّه. انْتَهَتِ اللُّعْبَة');
});

test('a child fills a letter with a finger, stopping on the way, then hears its name, sound and word', async ({ page }) => {
  const heard = await listen(page);
  await open(page, '/play?game=letters');
  await heard(LETTER_SAYS.start);
  const label = await page.getByLabel(/^حرف /).getAttribute('aria-label');
  const letter = LETTERS.find(({ name }) => label === `حرف ${name}`)!;
  const { points, dots } = shapeOf(letter.id);
  const half = Math.floor(points.length / 2);
  for (const part of [points.slice(0, half), points.slice(half)]) {
    await page.mouse.move(part[0][0], part[0][1]);
    await page.mouse.down();
    for (const [x, y] of part) await page.mouse.move(x, y);
    await page.mouse.up();
  }
  if (dots.length) await heard(LETTER_SAYS.rest(letter));
  for (const { x, y } of dots) await page.mouse.click(x, y);
  await heard(LETTER_SAYS.told(letter));
});
