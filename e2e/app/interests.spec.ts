import { expect, open, test } from './fixtures';
import { isCardBookmark } from '../../shared/bookmarkKind';

const stored = (page: import('@playwright/test').Page, key: string) => page.evaluate(name => localStorage.getItem(name), key);

test.describe('the first open', () => {
  test.use({ seed: { 'interests-asked': null } });

  test('asks what is memorized, then what to show with the first picks ticked, keeps a change and never asks again', async ({ page }) => {
    await open(page, '/');
    await expect(page.getByRole('heading', { name: 'ما تحفظ من القرآن؟' })).toBeVisible();
    await page.getByRole('button', { name: 'تابع', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'ماذا تحب أن يظهر لك؟' })).toBeVisible();
    await page.getByRole('button', { name: /^علوم القرآن،/ }).click();
    const tafsir = page.getByRole('checkbox', { name: 'من تفسير السعدي', exact: true });
    await expect(tafsir).not.toBeChecked();
    await tafsir.click();
    await expect(tafsir).toBeChecked();
    await page.getByRole('button', { name: 'ابدأ', exact: true }).click();
    const items = JSON.parse((await stored(page, 'interest-items'))!) as string[];
    expect(items).toContain('note-tafsir');
    expect(items).toContain('pair');
    expect(items).not.toContain('note-qiraat');
    expect(await stored(page, 'interests-asked')).toBe('1');
    expect(await stored(page, 'memorized-asked')).toBe('1');
    await expect(page.getByRole('radio', { name: 'لك', exact: true })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'التفسير', exact: true })).toBeVisible();
    await expect(page.getByRole('radio', { name: 'القراءات', exact: true })).toHaveCount(0);
    await page.reload();
    await expect(page.getByRole('radio', { name: 'لك', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'ماذا تحب أن يظهر لك؟' })).toHaveCount(0);
  });

  test('«القرآن كله» marks the whole Quran, and «تخطَّ» ends the welcome with the first picks', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'القرآن كله', exact: true }).click();
    expect(JSON.parse((await stored(page, 'memorized'))!)).toMatchObject({ all: true });
    await page.getByRole('button', { name: 'تخطَّ' }).filter({ visible: true }).click();
    await expect(page.getByRole('radio', { name: 'لك', exact: true })).toBeVisible();
    expect(await stored(page, 'interests-asked')).toBe('1');
    expect(await stored(page, 'interest-items')).toBeNull();
  });

  test('«ارجع» goes back to what is memorized, and «اختر الكل» picks every item', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'تابع', exact: true }).click();
    await page.getByRole('button', { name: 'اختر الكل', exact: true }).click();
    await page.getByRole('button', { name: /^علوم القرآن،/ }).click();
    await expect(page.getByRole('checkbox', { name: 'من تفسير السعدي', exact: true })).toBeChecked();
    await page.getByRole('button', { name: 'ارجع', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'ما تحفظ من القرآن؟' })).toBeVisible();
  });
});

test.describe('with balagha and the sira picked', () => {
  test.use({ seed: { interests: '["balagha","sira"]', 'interests-surprise': '0' } });

  test('a chip shows that interest\'s cards alone, and «لك» brings the mix back', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('radio', { name: 'البلاغة', exact: true }).click();
    await expect(page.getByRole('radio', { name: 'البلاغة', exact: true })).toBeChecked();
    await expect(page.getByRole('button', { name: /^اقرأ .*، جزء اليوم$/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'احفظ البطاقة' }).first()).toBeAttached();
    await page.getByRole('radio', { name: 'لك', exact: true }).click();
    await expect(page.getByRole('button', { name: /^اقرأ .*، جزء اليوم$/ })).toBeAttached();
  });

  test('the buttons under a card save it and take an interest out, with undo', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('radio', { name: 'البلاغة', exact: true }).click();
    const save = page.getByRole('button', { name: 'احفظ البطاقة' }).first();
    await save.scrollIntoViewIfNeeded();
    await save.click();
    const bookmarks = await stored(page, 'bookmarks');
    const ids = (JSON.parse(bookmarks ?? '[]') as { id: string }[]).map(b => b.id);
    expect(ids.some(isCardBookmark)).toBe(true);
    await page.getByRole('radio', { name: 'لك', exact: true }).click();
    const more = page.getByRole('button', { name: 'خيارات البطاقة' }).first();
    await more.scrollIntoViewIfNeeded();
    await more.click();
    const notMine = page.getByRole('button', { name: /ليس من اهتماماتي$/ });
    const name = (await notMine.getAttribute('aria-label'))!.match(/«(.+)»/)![1];
    await notMine.click();
    await expect(page.getByText(`أُزيل «${name}» من اهتماماتك`).first()).toBeVisible();
    await page.getByRole('button', { name: 'تراجع', exact: true }).first().click();
    await expect(page.getByText(`أُزيل «${name}» من اهتماماتك`)).toHaveCount(0);
  });

  test('settings show what is picked and change it', async ({ page }) => {
    await open(page, '/');
    await page.getByRole('button', { name: 'الإعدادات' }).click();
    const row = page.getByRole('button', { name: 'اهتماماتي: كل يوم، علوم اللغة العربية، السيرة والتاريخ' });
    await row.scrollIntoViewIfNeeded();
    await row.click();
    await page.getByRole('button', { name: /^علوم القرآن،/ }).click();
    await page.getByRole('checkbox', { name: 'من تفسير السعدي', exact: true }).click();
    expect(JSON.parse((await stored(page, 'interest-items'))!)).toContain('note-tafsir');
  });
});

for (const from of ['the welcome', 'the pencil on home'] as const) test.describe(`topics changed in ${from}`, () => {
  test.use({ seed: { interests: '["tajwid"]', 'interests-surprise': '0', ...(from === 'the welcome' ? { 'interests-asked': null } : {}) } });

  test('the feed that follows shows the new topic and not the old one', async ({ page }) => {
    await open(page, '/');
    if (from === 'the welcome') await page.getByRole('button', { name: 'تابع', exact: true }).click();
    else {
      await expect(page.getByRole('heading', { name: 'من تحفة الأطفال' }).first()).toBeVisible();
      await page.getByRole('button', { name: 'عدّل اهتماماتي' }).click();
    }
    await page.getByRole('button', { name: /^علوم القرآن،/ }).click();
    await page.getByRole('checkbox', { name: 'من غريب القرآن', exact: true }).click();
    await page.getByRole('checkbox', { name: 'من تحفة الأطفال', exact: true }).click();
    await page.getByRole('button', { name: from === 'the welcome' ? 'ابدأ' : 'إغلاق', exact: true }).filter({ visible: true }).last().click();
    await expect(page.getByRole('heading', { name: /غريب القرآن/ }).first()).toBeVisible();
    await expect(page.getByRole('heading', { name: /تحفة الأطفال/ })).toHaveCount(0);
  });
});
