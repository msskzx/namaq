import { expect, open, test } from './fixtures';

const HOLE = { x: 220, y: 746 };

test('a child digs, drags the stone in and covers it, then the palm grows with no touch and gives its dates', async ({ page }) => {
  await page.addInitScript(() => {
    const said: string[] = [];
    Object.assign(window, { said });
    window.speechSynthesis.cancel = () => {};
    window.speechSynthesis.speak = spoken => { said.push(spoken.text); setTimeout(() => spoken.onend?.({} as SpeechSynthesisEvent), 300); };
  });
  const heard = (words: string) => expect.poll(() => page.evaluate(() => (window as unknown as { said: string[] }).said.at(-1)), { timeout: 20_000 }).toBe(words);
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
