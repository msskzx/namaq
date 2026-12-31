import { expect, longPress, open, openTool, stored, test } from './fixtures';
import { surahName as S } from '../../shared/quran/surahNames';

// The book reader (docs/plans/book-reader.md): al-Sa'di, which comes with the app, page by page.
// The فاصلة is a page, set from the ribbon in the top bar (owner, 2026-11-17).
test('a book opens from the shelf, its فاصلة stays on its page while the reader turns pages, and its button comes back to it', async ({ page }) => {
  await open(page, '/');
  await openTool(page, 'المكتبة');
  await page.getByRole('link', { name: 'تيسير الكريم الرحمن' }).click();
  await page.getByRole('button', { name: 'ضع الفاصلة في هذه الصفحة: هنا توقفت' }).click();
  await expect(page.getByRole('button', { name: 'أزل الفاصلة من هذه الصفحة' })).toBeVisible();
  const marked = await stored<{ sadi?: { page: number } }>(page, 'reading-fasila');
  expect(marked?.sadi?.page).toBeGreaterThan(0);

  await page.getByRole('button', { name: 'فهرس الكتاب ومحفوظاته' }).click();
  await page.getByRole('link', { name: new RegExp(`^${S(2)}،`) }).click();
  await expect.poll(async () => (await stored<{ sadi?: { entry: number } }>(page, 'book-last'))?.sadi?.entry).toBe(1);
  expect((await stored<{ sadi?: { page: number } }>(page, 'reading-fasila'))?.sadi?.page).toBe(marked?.sadi?.page);
  await expect(page.getByRole('button', { name: 'ضع الفاصلة في هذه الصفحة: هنا توقفت' })).toBeVisible();

  await page.getByRole('button', { name: /عد إلى فاصلتك/ }).click();
  await expect(page.getByRole('button', { name: 'أزل الفاصلة من هذه الصفحة' })).toBeVisible();
  // A long press on a paragraph no longer offers the فاصلة: it saves, opens the mushaf or shares.
  const paragraph = page.getByText(/^تقدم الكلام|^واعلم/).first();
  await expect(async () => {
    await longPress(page, paragraph);
    await expect(page.getByRole('toolbar', { name: 'أزرار الفقرة' })).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  await expect(page.getByRole('toolbar', { name: 'أزرار الفقرة' }).getByRole('button', { name: /الفاصلة/ })).toHaveCount(0);

  // A saved paragraph goes into the one list of saved things, which «مدونتي» reads (owner, 2026-12-12).
  await page.getByRole('toolbar', { name: 'أزرار الفقرة' }).getByRole('button', { name: 'احفظ الفقرة' }).click();
  await expect.poll(async () => (await stored<{ id: string }[]>(page, 'bookmarks'))?.map(item => item.id)).toEqual([expect.stringMatching(/^text:sadi:p\d+\.\d+$/)]);
  await expect(async () => {
    await longPress(page, paragraph);
    await expect(page.getByRole('toolbar', { name: 'أزرار الفقرة' }).getByRole('button', { name: 'أزلها من المحفوظات' })).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  await open(page, '/library');
  await expect(page.getByText(/^فقرة، محفوظة /)).toBeVisible();
  await page.getByRole('button', { name: /^افتح الفقرة في / }).click();
  await expect(page).toHaveURL(/\/book\?id=sadi&entry=\d+&at=\d+/);
});

test('a book opened at an ayah far down its page keeps the top bar in reach', async ({ page }) => {
  await open(page, '/book?id=sadi&ayah=13:37');
  await expect(page.getByText('ولقد أنزلنا هذا القرآن والكتاب حكما', { exact: false }).first()).toBeInViewport();
  await expect(page.getByRole('button', { name: 'ضع الفاصلة في هذه الصفحة: هنا توقفت' })).toBeInViewport();
});

test('the search finds a word in the book whatever its vowel marks, and opens its page', async ({ page }) => {
  await open(page, '/book?id=sadi');
  await page.getByRole('button', { name: 'ابحث في الكتاب' }).click();
  await page.getByRole('textbox').fill('غشاوة');
  await page.getByRole('link').filter({ hasText: 'ص ٤١' }).first().click();
  await expect(page.getByText('ص ٤١', { exact: true })).toBeVisible();
});

test('the two books of word meanings open from the library as books, on their first page, and turn to a word from the contents', async ({ page }) => {
  await open(page, '/');
  await openTool(page, 'المكتبة');
  await page.getByRole('link', { name: 'تفسير غريب القرآن' }).click();
  await expect(page).toHaveURL(/\/book\?id=gharib/);
  await expect(page.getByText('ص ٣', { exact: true })).toBeAttached();
  await open(page, '/book?id=gharib&ayah=2:7');
  await expect(page.getByText('ص ٤٠', { exact: true })).toBeAttached();

  await open(page, '/book?id=mufradat&printed=1:499');
  await page.getByRole('button', { name: 'فهرس الكتاب ومحفوظاته' }).click();
  const chapter = page.getByRole('link', { name: 'كتاب الضّاد، ص ٥٠١' });
  await chapter.click();
  await expect(chapter).toHaveCount(0);
  await expect(page.getByText('كتاب الضّاد', { exact: true })).toBeVisible();
  await expect(page.getByText('ص ٥٠١', { exact: true })).toBeAttached();
});

test('the mushaf keeps its فاصلة on a page apart from the page open', async ({ page }) => {
  await open(page, '/read');
  // A tap on an ayah brings the bars.
  await page.getByText(/^ٱلۡحَمۡدُ/).first().click();
  await page.getByRole('button', { name: 'ضع الفاصلة في هذه الصفحة: هنا توقفت' }).click();
  await expect.poll(async () => (await stored<{ quran?: { key: string; page: number } }>(page, 'reading-fasila'))?.quran).toEqual({ key: '1:1', page: 1 });
  await expect(page.getByRole('button', { name: 'أزل الفاصلة من هذه الصفحة' })).toBeVisible();
});

// Book management moved from the settings to the library (owner, 2026-11-17): the pencil turns on editing.
test('the pencil hides a built-in book and brings it back, and the check ends editing', async ({ page }) => {
  await open(page, '/books');
  await expect(page.getByRole('button', { name: /^أخفِ/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'تعديل الكتب' }).click();
  await page.getByRole('button', { name: 'أخفِ تيسير الكريم الرحمن' }).click();
  await expect(page.getByRole('button', { name: 'أظهر تيسير الكريم الرحمن' })).toBeVisible();
  await page.getByRole('button', { name: 'تم' }).click();
  // Hidden, it leaves the shelf until editing brings it back.
  await expect(page.getByRole('link', { name: 'تيسير الكريم الرحمن' })).toHaveCount(0);
  await page.getByRole('button', { name: 'تعديل الكتب' }).click();
  await page.getByRole('button', { name: 'أظهر تيسير الكريم الرحمن' }).click();
  await page.getByRole('button', { name: 'تم' }).click();
  await page.getByRole('link', { name: 'تيسير الكريم الرحمن' }).click();
  await expect(page.getByRole('button', { name: 'فهرس الكتاب ومحفوظاته' })).toBeVisible();
});

// Each book is drawn as a cover from its name, three in a row (owner, 2026-12-23). A cover is a picture, so its title is
// read from its label, and what the book still needs sits under it.
test('the library shows covers three in a row, with the download under the cover', async ({ page }) => {
  await open(page, '/books');
  const boxes = await Promise.all(['تيسير الكريم الرحمن', 'التبيان في إعراب القرآن', 'الإتقان في علوم القرآن']
    .map(name => page.getByLabel(name, { exact: true }).boundingBox()));
  expect(new Set(boxes.map(box => Math.round(box!.y))).size).toBe(1);
  const download = await page.getByRole('button', { name: 'نزّل التبيان في إعراب القرآن' }).boundingBox();
  expect(download!.y).toBeGreaterThanOrEqual(boxes[1]!.y + boxes[1]!.height - 1);
});

test('a quotation in the commentary on 2:6 opens its own verse in al-Anam', async ({ page }) => {
  await open(page, '/book?id=sadi&entry=2&at=789');
  await page.getByRole('link', { name: /وَنُقَلِّبُ أَفْئِدَتَهُمْ/ }).first().click();
  await expect(page).toHaveURL(/\/mushaf\?.*at=6(%3A|:)110/);
});

test('global and Quran search find a book by subject and author and open it', async ({ page }) => {
  for (const [route, field] of [['/search', 'ابحث في كل شيء'], ['/quran', 'ابحث في علوم القرآن']]) {
    await open(page, route);
    await page.getByLabel(field).fill('تفسير السعدي');
    await page.getByRole('link', { name: /تيسير الكريم الرحمن.*جاهز للقراءة/ }).click();
    await expect(page).toHaveURL(/\/book\?id=sadi/);
  }
});

test('Hadith books stay in global search and out of Quran studies', async ({ page }) => {
  await open(page, '/search');
  await page.getByLabel('ابحث في كل شيء').fill('صحيح البخاري');
  await expect(page.getByRole('link', { name: /صحيح البخاري.*جاهز للقراءة/ })).toBeVisible();
  await open(page, '/quran');
  await page.getByLabel('ابحث في علوم القرآن').fill('صحيح البخاري');
  await expect(page.getByText('لا توجد نتيجة مطابقة.')).toBeVisible();
});

test('a download result replaces the library filter even when opening the same title again', async ({ page }) => {
  await open(page, '/books');
  for (const filter of ['البخاري', 'مسلم']) {
    await page.getByLabel('ابحث في المكتبة').fill(filter);
    await page.getByRole('button', { name: 'تعديل الكتب' }).click();
    await page.getByRole('tab', { name: 'الرئيسية', exact: true }).click();
    await page.getByRole('button', { name: 'البحث', exact: true }).click();
    await page.getByLabel('ابحث في كل شيء').fill('الكشاف');
    await page.getByRole('link', { name: /الكشاف.*يحتاج إلى تنزيل/ }).click();
    await expect(page.getByRole('button', { name: /نزّل الكشاف/ })).toBeVisible();
  }
});
