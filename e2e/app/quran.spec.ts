import type { Page } from '@playwright/test';
import { doorTo, closeSource, expect, mushafAt, onScreen, open, openCards, openSource, openTool, readerPage, shown, swipePager, tab, test } from './fixtures';
import { surahName as S } from '../../shared/quran/surahNames';
import { mushafMarkOrder as drawn } from '../../shared/quran/quranText/markOrder';
import { AYAT_SCENES, drawnName, pageNames } from '../../shared/scenes/drawn';
import { drawnMeanings } from '../../shared/scenes/drawn/meanings';
import { openContent } from '../phoneContent';
import { DARK_SEA_KEY, darkSeaTitle } from '../../shared/quran/scenes/darkSea';

test.beforeAll(async () => { await openContent(); });

// Owner 2026-12-15: the mushaf card names where the reader stopped. It has no buttons of its own (owner, 2026-12-26): a tap
// opens the mushaf there, and the mushaf's «الفهرس» goes to any surah.
test.describe('the mushaf card', () => {
  test.use({ seed: { 'reading-fasila': { quran: { key: '3:7', page: 50 } } } });
  test('says where the reader stopped, opens the mushaf there, and the index is in the mushaf', async ({ page }) => {
    await open(page, '/quran');
    const card = page.getByRole('link', { name: 'المصحف', exact: true });
    for (const text of [S(3), 'الآية ٧، الجزء ٣، ص ٥٠']) await expect(card.getByText(text, { exact: true })).toBeVisible();
    await card.click();
    await expect.poll(() => readerPage(page)).toBe(50);
    await page.mouse.click(page.viewportSize()!.width / 2, page.viewportSize()!.height / 2);
    await page.getByRole('button', { name: 'فهرس السور والبحث' }).click();
    await page.getByText(S(18), { exact: true }).first().click();
    await expect.poll(() => readerPage(page)).toBe(293);
  });
});

// Every ayah page is reached from the Quran tab, beside the mushaf (owner, 2026-11-28).
test('«الآيات» opens every ayah page: a surah, then its ayah, or a typed place', async ({ page }) => {
  await open(page, '/');
  await tab(page, 'القرآن').click();
  await page.getByRole('link', { name: doorTo('الآيات') }).click();
  await page.getByRole('link', { name: `سورة ${S(2)}، ٢٨٦ آية` }).click();
  await expect(page.getByRole('heading', { name: S(2) })).toBeVisible();
  await page.getByRole('link', { name: new RegExp(`^${S(2)} ٥: `) }).click();
  await expect(page).toHaveURL(/\/ayah\?key=2(%3A|:)5/);
  await open(page, '/ayat');
  await page.getByLabel('ابحث عن سورة أو آية').fill('البقرة ٣٦');
  await page.getByRole('link', { name: new RegExp(`^${S(2)} ٣٦: `) }).click();
  await expect(page).toHaveURL(/\/ayah\?key=2(%3A|:)36/);
});

test('the ties between surahs narrow to a juz and cite their books', async ({ page }) => {
  await open(page, '/order');
  await expect(page.getByRole('heading', { name: S(1), exact: true }).first()).toBeVisible();
  await page.getByRole('checkbox', { name: 'الجزء ١', exact: true }).click();
  await expect(page.getByRole('heading', { name: S(2), exact: true }).first()).toBeVisible();
  // Our headings stand outside the book's quote, as the app's (owner, 2026-12-12).
  await expect(page.getByRole('heading', { name: `${S(1)} و${S(2)}` })).toBeVisible();
  await page.evaluate(() => { window.open = url => { (window as unknown as { externalUrl: string }).externalUrl = String(url); return null; }; });
  // Its books are on the source line under it; a tap opens each with its page (owner, 2026-11-20).
  await openSource(page, 'السيوطي، تناسق الدرر');
  await page.getByRole('link', { name: /ص٥٣/ }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { externalUrl: string }).externalUrl)).toBe('https://shamela.ws/book/9992/51');
  await closeSource(page);
  // The strip is an inverted list (mirrored), so its far end is the largest scrollLeft; scrollTo() does not move it.
  await page.getByRole('checkbox', { name: 'الجزء ١', exact: true }).evaluate(element => {
    let strip = element.parentElement;
    while (strip && strip.scrollWidth <= strip.clientWidth) strip = strip.parentElement;
    if (strip) strip.scrollLeft = strip.scrollWidth;
  });
  await page.getByRole('checkbox', { name: 'الجزء ٣٠', exact: true }).click();
  await expect(page.getByRole('heading', { name: drawn(S(78)), exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: 'مقصود السورتين' }).first().click();
  await expect(page.getByRole('button', { name: /^المصدر: البقاعي، نظم الدرر/ }).first()).toBeVisible();
});

// The numbers looked like surahs, and a search kept to the first juz without saying so (owner, 2027-01-02).
test('the ties between surahs name the juz chosen, and offers a search of them all when that juz has no such surah', async ({ page }) => {
  await open(page, '/order');
  const first = page.getByRole('checkbox', { name: 'الجزء ١', exact: true });
  await expect(first).toHaveText('١');
  await first.click();
  await expect(first).toHaveText('الجزء ١');
  const search = page.getByRole('textbox', { name: 'ابحث في الصلة بين السور' });
  await search.fill('الناس');
  await page.getByRole('button', { name: 'ابحث في جميع الأجزاء' }).click();
  await expect(search).toHaveValue('الناس');
  await expect(first).not.toBeChecked();
  await expect(page.getByRole('heading', { name: drawn(S(114)), exact: true }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'مقصود السورتين' })).toHaveCount(1);
  await search.fill('قلم رصاص');
  await expect(page.getByText('لا سورة بهذا الاسم', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'ابحث في جميع الأجزاء' })).toHaveCount(0);
});

// The owner's order of the views, 2027-01-02: tawqifi first, then the one that leaves out some surahs, then the Companions' choice;
// each scholar has one sentence of his own and its place.
test('«نظم السور» opens the scholars\' views on the order of the surahs, and a saying opens its page in the book', async ({ page }) => {
  await open(page, '/quran');
  await page.getByRole('link', { name: doorTo('نظم السور') }).click();
  await page.getByRole('link', { name: doorTo('ترتيب السور') }).filter({ visible: true }).click();
  await expect(page).toHaveURL(/\/order-views/);
  await expect(page.getByText(/كَانَ جِبْرِيلُ يَعْرِضُ/).first()).toBeVisible();
  const views = page.getByRole('heading', { name: /^(توقيفي|توقيفي إلا بعض السور|اجتهاد من الصحابة)$/ });
  await expect(views).toHaveText(['توقيفي', 'توقيفي إلا بعض السور', 'اجتهاد من الصحابة']);
  await openSource(page, 'الإتقان، ١/٢١٧');
  await page.getByRole('link', { name: 'في التطبيق، الإتقان، ١/٢١٧' }).click();
  await expect(page).toHaveURL(/\/book\?id=itqan&printed=1(%3A|:)217/);
});

// The list (owner, 2026-12-26, replacing 2026-11-24): a tall cover with the scene's name on it and only its buttons and books under it;
// the ayah and what the scholars said are read inside the scene.
// The scene (owner, 2026-12-11): a scroll down through one stop per part of the ayah; each saying alone with «who · book page»
// under it, never «قال فلان» over it, and never «قيل»; no «شغّل» and no «ما هذه الظلمات؟» heading.
test('«مشاهد» lists the sea scene with its name and its book alone; it opens full screen and scrolls down an-Nur 40, each saying with who said it under it', async ({ page }) => {
  // The scene walks every stop of the ayah, as the «الرحمن» test below walks its scene, so it gets the same budget.
  test.setTimeout(90_000);
  await open(page, '/scenes');
  await page.getByRole('textbox', { name: 'ابحث في المشاهد' }).fill('بحر لجي');
  await expect(page.getByText(/^جامع البيان للطبري/).first()).toBeVisible();
  await expect(page.getByText('«وهذا مَثَلٌ آخرُ ضرَبَه اللهُ لأعمالِ الكفارِ»')).toHaveCount(0);
  await page.getByRole('link', { name: `افتح مشهد ${darkSeaTitle(S(Number(DARK_SEA_KEY.split(':')[0])))}` }).click();
  await expect(page).toHaveURL(/\/scene/);
  await expect(page.getByRole('button', { name: /^استمع إلى/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'شغّل' })).toHaveCount(0);
  // A stop is the one on screen when every box around its saying is opaque; the saying's own stop holds its «who · book» line.
  // Marks are left out of the match: the app's Text puts a shadda and its vowel in the order the font draws best.
  const stopOf = (text: string) => page.evaluate(said => {
    const bare = (value: string) => value.replace(/[\u064B-\u0652]/g, '');
    const element = [...document.querySelectorAll('div')].find(each => each.childElementCount === 0 && bare(each.textContent ?? '') === bare(said));
    if (!element) return { opacity: 0, around: '' };
    let opacity = 1;
    for (let at: Element | null = element; at; at = at.parentElement) opacity *= Number(getComputedStyle(at).opacity);
    return { opacity, around: element.parentElement?.parentElement?.textContent ?? '' };
  }, text);
  await page.getByRole('button', { name: /^استمع إلى/ }).click({ trial: true });
  const stops: [string, string, string][] = [
    ['بحر لجي', 'بعيد قعره، طويل مداه', 'السعدي، تيسير الكريم الرحمن ص ٥٦٩'],
    ['موج', 'يَغْشَى البحرَ موجٌ', 'الطبري، جامع البيان ١٧/٣٢٩'],
    ['موج فوقه', 'مِن فوقِ الموجِ موجٌ آخرُ يَغْشاه', 'الطبري، جامع البيان ١٧/٣٢٩'],
    ['سحاب', 'مِن فوقِ الموجِ الثاني الذي يَغْشَى الموجَ الأَوَّلَ، سَحابٌ', 'الطبري، جامع البيان ١٧/٣٢٩'],
    ['لم يكد يراها', 'لم يقرب أن يراها، فضلا عن أن يراها', 'الزمخشري، الكشاف ٣/٢٤٤'],
  ];
  for (const [shot, saying, under] of stops) {
    await page.getByRole('tab', { name: shot, exact: true }).click();
    await expect(page.getByRole('tab', { name: shot, exact: true })).toHaveAttribute('aria-selected', 'true');
    await expect.poll(async () => (await stopOf(saying)).opacity, { message: shot }).toBeGreaterThan(0.9);
    expect((await stopOf(saying)).around).toContain(under);
    await expect(page.getByText(/^قال /)).toHaveCount(0);
    await expect(page.getByText(/(^|[\s«(])[وف]?قيل/)).toHaveCount(0);
  }
  // Owner, 2026-12-12: al-Sa'di's «who · book» line under the darknesses shows only once all his words have come.
  const darkness = () => page.evaluate(last => {
    const bare = (value: string) => value.replace(/[\u064B-\u0652]/g, '');
    const seen = (element: Element | null) => { let opacity = 1; for (let at = element; at; at = at.parentElement) opacity *= Number(getComputedStyle(at).opacity); return opacity; };
    const lastPart = [...document.querySelectorAll('div')].find(each => each.childElementCount === 0 && bare(each.textContent ?? '') === bare(last));
    const source = lastPart?.parentElement?.parentElement?.lastElementChild ?? null;
    return { last: seen(lastPart ?? null), source: seen(source) };
  }, 'ثم فوق ذلك ظلمة الليل البهيم، فاشتدت الظلمة جدا');
  await page.getByRole('tab', { name: 'سحاب', exact: true }).click();
  await expect(page.getByRole('tab', { name: 'سحاب', exact: true })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: 'ظلمات بعضها فوق بعض', exact: true }).click();
  await expect(page.getByRole('tab', { name: 'ظلمات بعضها فوق بعض', exact: true })).toHaveAttribute('aria-selected', 'true');
  expect((await darkness()).source).toBeLessThan(0.5);
  await expect.poll(async () => (await darkness()).source, { timeout: 10_000 }).toBeGreaterThan(0.9);
  expect((await darkness()).last).toBeGreaterThan(0.9);
  await page.getByRole('tab', { name: 'فما له من نور', exact: true }).click();
  await expect(page.getByRole('tab', { name: 'فما له من نور', exact: true })).toHaveAttribute('aria-selected', 'true');
  await page.waitForTimeout(800); // the glide to the stop ends; a wheel mid-glide is lost to it
  await page.mouse.move(220, 480);
  await page.mouse.wheel(0, 600);
  await expect(page.getByRole('tab', { name: 'معنى المثل', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText('ما هذه الظلمات؟')).toHaveCount(0);
  await page.waitForTimeout(800); // the snap to the meaning page ends first, as above
  await page.mouse.wheel(0, -600);
  await expect(page.getByRole('tab', { name: 'فما له من نور', exact: true })).toHaveAttribute('aria-selected', 'true');
});

test('a drawn scene opens from «مشاهد», turns to its pages, and a word\'s meaning opens the ayah\'s sheet', async ({ page }) => {
  const scene = AYAT_SCENES.find(({ pages }) => pages.slice(1).some(each => each.meanings.length > 0))!;
  const at = scene.pages.findIndex((each, i) => i > 0 && each.meanings.length > 0);
  const explained = scene.pages[at], name = pageNames(scene)[at];
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await open(page, '/scenes');
  await page.getByRole('textbox', { name: 'ابحث في المشاهد' }).fill(drawnName(scene));
  await page.getByRole('link', { name: `افتح مشهد ${drawnName(scene)}` }).click();
  await expect(page).toHaveURL(/\/scene/);
  await page.getByRole('tab', { name, exact: true }).click();
  await expect(page.getByRole('tab', { name, exact: true })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('button', { name: explained.meanings[0].meaning }).click();
  // A meaning copied from al-Sa'di opens his tafsir, one from the word books opens «المعنى».
  const [opened, beside] = drawnMeanings(scene, explained)[0].says.book === 'sadi' ? ['التفسير', 'المعنى'] : ['المعنى', 'التفسير'];
  await expect(page.getByRole('tab', { name: opened })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('tab', { name: beside })).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/\/scenes$/);
});

// «الرحمن» (owner, 2026-11-24): still pages, the first with the name and its counts, the hadith pages each naming it; the
// share button shares the very pages shown. Owner, 2026-12-15: the galaxy on page 2; the bars stay hidden until a tap on the
// page, as in the mushaf; «الفهرس» turns to a part.
test('«الرحمن» opens from «مشاهد» on its name and counts, turns its pages, and shares them', async ({ page }) => {
  test.setTimeout(90_000);
  await open(page, '/scenes');
  await page.getByRole('textbox', { name: 'ابحث في المشاهد' }).fill('الرحمن');
  await page.getByRole('link', { name: 'افتح مشهد الرحمن' }).click();
  await expect(page).toHaveURL(/\/scene/);
  await expect(page.getByText(/حديثًا من الصحيحين/).last()).toBeVisible({ timeout: 20_000 });
  await expect(page.getByText(/^١ من /)).toHaveCount(0);
  // Every page holds its words at the one text size: none had to shrink to keep a hadith's last words on it.
  await expect(page.getByTestId('rahman-fits')).toBeAttached();
  // On the web the wheel turns the page a finger would.
  await page.getByText(/حديثًا من الصحيحين/).last().click();
  await expect(page.getByText(/^١ من /)).toBeVisible();
  await page.mouse.move(220, 480);
  await page.mouse.wheel(0, 600);
  await expect(page.getByText(/^٢ من /)).toBeVisible();
  await expect(page.getByRole('img', { name: /مجرة/ })).toBeInViewport();
  await page.getByRole('button', { name: 'فهرس مشهد الرحمن' }).click();
  // The list is longer than its sheet, and its last hadith can be reached.
  const lastPart = page.getByRole('button', { name: /صحيح (البخاري|مسلم)/ }).last();
  await expect(lastPart).not.toBeInViewport();
  await page.mouse.move(220, 700);
  await page.mouse.wheel(0, 2000);
  await expect(lastPart).toBeInViewport();
  await page.mouse.wheel(0, -2000);
  await page.getByRole('button', { name: /^\S+\. سورة الرحمن / }).click();
  await expect(page.getByText(/^٢ من /)).toHaveCount(0);
  await expect(page.getByText('سورة الرحمن').first()).toBeVisible();
  await page.getByRole('button', { name: 'شارك هذه الصفحات' }).click();
  await expect(page.getByRole('button', { name: 'شارك هذه الصورة' })).toBeVisible({ timeout: 30_000 });
});

// The connections studio, the kinds rows and the auto-linked words left release 1 (owner, 2026-12-12, #1553): they were our
// own, not a book's. Every matrix, a book's too, has the read-along studio only.
test('every matrix has one studio, the read-along, a book matrix too', async ({ page }) => {
  // The cards either side are drawn off screen, ready for a swipe: only the open card's buttons count.
  const onScreen = async (name: string) => {
    const buttons = page.getByRole('button', { name, exact: true });
    const found = [];
    for (let i = 0; i < await buttons.count(); i++) {
      const box = await buttons.nth(i).boundingBox();
      if (box && box.x >= 0 && box.x + box.width <= 390) found.push(buttons.nth(i));
    }
    return found;
  };
  await openCards(page);
  await expect(page.getByLabel(/^الشجرة ١ من /)).toBeAttached();
  await expect.poll(async () => (await onScreen('التحريك، القراءة')).length).toBe(1);
  expect(await onScreen('استوديو الروابط')).toHaveLength(0);
  await (await onScreen('التحريك، القراءة'))[0].click();
  await page.getByRole('button', { name: 'اقرأ مع التظليل' }).click();
  await expect(page.getByRole('button', { name: 'إيقاف مؤقت' })).toBeVisible();
  await page.getByRole('button', { name: 'إغلاق التحريك' }).click();
  // A swipe turns to the next card.
  await page.mouse.move(80, 400);
  await page.mouse.down();
  await page.mouse.move(330, 400, { steps: 8 });
  await page.mouse.up();
  await expect(page.getByLabel(/^الشجرة ٢ من /)).toBeAttached();
  // al-Baqarah 6–7 with Ya Sin 10–11 has book connections.
  await page.getByRole('button', { name: 'ابحث' }).click();
  const box = page.getByLabel('ابحث عن عبارة مشتركة بين آيتين أو أكثر');
  await box.fill('سواء عليهم أأنذرتهم أم لم تنذرهم لا يؤمنون');
  await box.press('Enter');
  await expect(page.getByRole('button', { name: `${S(36)} ١٠`, exact: true }).filter({ visible: true }).first()).toBeInViewport();
  await expect.poll(async () => (await onScreen('التحريك، القراءة')).length).toBe(1);
  expect(await onScreen('استوديو الروابط')).toHaveLength(0);
  await expect(page.getByRole('checkbox', { name: /^اربط مواضع / })).toHaveCount(0);
});

test('the mutashabih tab opens on its index by surah; a row opens its card, which gives each book\'s answer, and the list button picks a surah', async ({ page }) => {
  // Owner, 2026-11-24 (sketch quran-design/mutashabih-page): the index (design ب) leads to the card's page (design أ).
  // Owner, 2026-12-02 (sketch mutashabih-surah-pick, option ب): the list button opens a sheet of the surahs, from a card too,
  // and a sideways swipe on the index turns to the next surah.
  await open(page, '/branches');
  const heading = (name: string) => page.getByRole('heading', { name }).filter({ visible: true });
  await expect(heading('الفَاتِحَةْ')).toBeVisible();
  await page.getByRole('link', { name: /^الفَاتِحَةْ ١: / }).first().click();
  await expect(page.getByLabel(/^الشجرة ١ من /)).toBeAttached();
  await page.getByRole('button', { name: 'فهرس المتشابه بالسور' }).click();
  await page.getByRole('button', { name: /^١٨ سورة الكَهْفْ، / }).click();
  await expect(heading('الكَهْفْ')).toBeInViewport();
  await swipePager(page, 1);
  await expect(heading('مَرْيَمْ')).toBeInViewport();
  // Al-Baqarah 126 and Ibrahim 35: three books give their reason, oldest author first, each from where his answer starts.
  await page.getByRole('button', { name: 'ابحث' }).click();
  const box = page.getByLabel('ابحث عن عبارة مشتركة بين آيتين أو أكثر');
  await box.fill('رب اجعل هذا');
  await box.press('Enter');
  const said = page.getByText(/^(الإسكافي|الكرماني|ابن الزبير)، /).filter({ visible: true });
  await expect(said).toHaveText([/^الإسكافي، /, /^الكرماني، /, /^ابن الزبير، /]);
  await expect(page.getByText(/^والجواب عن ذلك من وجهين/).filter({ visible: true })).toBeVisible();
});

test.describe('branches', () => {
  // The first-visit hint lies over the chips under a full-height tree, and closes by itself after a while.
  test.use({ seed: { 'hints-seen': ['branches'] } });
  // These tests are about the tree. Every card opens as its matrix (no setting picks the tree since 2026-11-23), so each
  // test switches the open card to its tree with the card's own button.
  const showTree = async (page: Page) => {
    // The cards either side are drawn off screen: only the open card's button is visible.
    await page.getByRole('button', { name: 'عرض الشجرة' }).filter({ visible: true }).first().click();
    await expect(page.getByRole('button', { name: 'عرض المصفوفة' }).filter({ visible: true }).first()).toBeVisible();
  };
  // The trees searched for below are our own (no book compares them), so they sit under «تدبّر».
  const openPondering = async (page: Page) => {
    await open(page, '/branches');
    await page.getByRole('tab', { name: 'تدبّر' }).click();
    await expect(page.getByRole('tab', { name: 'تدبّر' })).toHaveAttribute('aria-selected', 'true');
  };
  const search = async (page: Page, phrase: string) => {
    await openPondering(page);
    await page.getByRole('button', { name: 'ابحث' }).click();
    const box = page.getByLabel('ابحث عن عبارة مشتركة بين آيتين أو أكثر');
    await box.fill(phrase);
    await box.press('Enter');
    await showTree(page);
  };

  test('the tree switches to the matrix and back', async ({ page }) => {
    await openCards(page);
    await expect(page.getByLabel(/^الشجرة ١ من /)).toBeAttached();
    // Each card has its own switch, under it.
    await showTree(page);
    await page.getByRole('button', { name: 'عرض المصفوفة' }).first().click();
    await expect(page.getByRole('button', { name: /^قراءة / }).first()).toBeVisible();
    await page.getByRole('button', { name: 'عرض الشجرة' }).first().click();
    await expect(page.getByRole('button', { name: 'حفظ الشجرة' }).first()).toBeVisible();
  });

  test('a tree is saved, shows in «مدونتي» on home, and its «افتح» opens the tree', async ({ page }) => {
    await openCards(page);
    await page.getByRole('button', { name: 'حفظ الشجرة' }).first().click();
    await tab(page, 'الرئيسية').click();
    await openTool(page, 'مدونتي');
    // Saved, the tree shows in full as the feed draws it (owner, 2026-12-04), and its «افتح» is the tree itself.
    await expect(page.getByRole('button', { name: /^قراءة / }).first()).toBeVisible();
    await page.getByRole('button', { name: /^افتح الشجرة/ }).first().click();
    // The saved tree opens, its save button lit.
    await expect(page.getByRole('button', { name: 'إزالة من المحفوظات' }).filter({ visible: true }).first()).toBeVisible();
  });

  test('the search narrows the trees to a phrase', async ({ page }) => {
    await openPondering(page);
    await page.getByRole('button', { name: 'ابحث' }).click();
    const box = page.getByLabel('ابحث عن عبارة مشتركة بين آيتين أو أكثر');
    await box.fill('إن المتقين');
    await box.press('Enter');
    await expect(page.getByText('«إن المتقين»')).toBeVisible();
    await showTree(page);
    await expect(page.getByRole('button', { name: `سورة ${S(44)}` })).toBeVisible();
  });

  test('the studio grows a tree to its end', async ({ page }) => {
    await search(page, 'إن المتقين في');
    await page.getByRole('button', { name: 'التحريك، نمو الشجرة' }).first().click();
    await page.getByRole('button', { name: 'السرعة 1×' }).click();
    await page.getByRole('button', { name: 'شاهد الشجرة تنمو' }).click();
    await expect(page.getByRole('button', { name: 'إيقاف مؤقت' })).toBeVisible();
    // Once grown, each ayah's path is lit in turn and its ayah read under the tree word by word, the word read lit.
    await expect(page.getByRole('button', { name: `قارن ${S(15)} ٤٥` })).toBeVisible({ timeout: 20_000 });
    await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('span, div')].some(item => getComputedStyle(item).backgroundColor === 'rgb(246, 220, 154)')), { timeout: 15_000 }).toBe(true);
  });

  test('the tree video draws each box from where the app laid out its labels and words', async ({ page }) => {
    await search(page, 'إن المتقين في');
    await page.getByRole('button', { name: 'التحريك، نمو الشجرة' }).first().click();
    await page.getByRole('button', { name: 'شارك كفيديو' }).click();
    await expect.poll(() => page.frames().length).toBeGreaterThan(1);
    const recorder = page.frames().find(frame => frame !== page.mainFrame())!;
    await expect.poll(() => recorder.evaluate(() => typeof (window as unknown as { INPUT?: unknown }).INPUT)).toBe('object');
    const scene = await recorder.evaluate(() => (window as unknown as { INPUT: { scene: { boxes: { bare?: boolean; parts?: { label?: string; tab?: boolean; words?: unknown[]; size: number }[] }[] }; look: { ui: string } } }).INPUT);
    const boxes = scene.scene.boxes.filter(item => !item.bare);
    expect(boxes.length).toBeGreaterThan(5);
    // Every box carries its words and references at the places the app drew them, the references in the app's font size.
    for (const item of boxes) {
      expect(item.parts?.some(part => part.words?.length)).toBe(true);
      for (const part of item.parts!.filter(part => part.label)) expect(part.size).toBe(13);
    }
    // No tabs: every box names its ayah inside (owner, 2026-11-16).
    expect(boxes.some(item => item.parts!.some(part => part.tab))).toBe(false);
    // Every box ending an ayah closes with the sign: its number, which the Quran font draws as the sign.
    for (const item of boxes.filter(item => item.parts!.some(part => part.label && /[٠-٩]$/.test(part.label)))) {
      const words = item.parts!.flatMap(part => (part.words ?? []) as { text: string }[]);
      expect(words.at(-1)?.text).toMatch(/^[٠-٩]+$/);
    }
    expect(scene.look.ui).toContain('Amiri');
  });

  test('the tree video draws a braid as the app does: each strand outlined with its words, and its curves; the tree whole in the frame', async ({ page }) => {
    await search(page, 'عليكم الميتة والدم ولحم الخنزير وما أهل');
    await page.getByRole('button', { name: 'التحريك، نمو الشجرة' }).first().click();
    await page.getByRole('button', { name: 'شارك كفيديو' }).click();
    await expect.poll(() => page.frames().length).toBeGreaterThan(1);
    const recorder = page.frames().find(frame => frame !== page.mainFrame())!;
    await expect.poll(() => recorder.evaluate(() => typeof (window as unknown as { INPUT?: unknown }).INPUT)).toBe('object');
    type Rect = { x: number; y: number; w: number; h: number };
    type Part = Rect & { frame?: boolean; braid?: { count: number; join: boolean }; words?: { text: string }[]; label?: string };
    type Scene = { width: number; height: number; boxes: (Rect & { parts?: Part[] })[] };
    const scene = await recorder.evaluate(() => (window as unknown as { INPUT: { scene: Scene } }).INPUT.scene);
    const parts = scene.boxes.flatMap(item => item.parts ?? []);
    // al-Ma'ida 3 reads «الميتةُ والدمُ ولحمُ» where al-Baqara 173 and al-Nahl 115 read «الميتةَ والدمَ ولحمَ»:
    // strands each outlined, a curve into them and one out, and no «… / …» text.
    expect(parts.filter(part => part.frame).length).toBeGreaterThanOrEqual(2);
    expect(parts.some(part => part.braid && !part.braid.join)).toBe(true);
    expect(parts.some(part => part.braid?.join)).toBe(true);
    expect(parts.flatMap(part => part.words ?? []).some(word => word.text.includes('/'))).toBe(false);
    // The frame is sized from what it holds, so a tree shown zoomed out on a phone is not drawn too big for the frame.
    for (const rect of [...scene.boxes, ...parts]) {
      expect(rect.x + rect.w).toBeLessThanOrEqual(scene.width + 0.5);
      expect(rect.y + rect.h).toBeLessThanOrEqual(scene.height + 0.5);
    }
  });

  test('any box only one path runs through toggles that path, however quickly the boxes are tapped', async ({ page }) => {
    await search(page, 'بدت لهما سوآتهما وطفقا يخصفان');
    // Two roots (al-A'raf 22, Taha 121) meet in one box, then part again into two leaves.
    const node = (name: RegExp) => page.getByRole('button', { name }).first();
    const rootA = node(/^فَدَلَّىٰهُمَا /), leafA = node(new RegExp(`^${S(7)} ٢٢ وَنَادَىٰهُمَا `)), rootB = node(/فَأَكَلَا /), leafB = node(new RegExp(`^${S(20)} ١٢١`));
    const litA = page.getByRole('button', { name: `قارن ${S(7)} ٢٢` }), litB = page.getByRole('button', { name: `قارن ${S(20)} ١٢١` });
    await rootA.click();
    await expect(litA).toBeVisible();
    await leafA.click();
    await expect(litA).toBeHidden();
    await leafB.click();
    await expect(litB).toBeVisible();
    await rootB.click();
    await expect(litB).toBeHidden();
    // Two quick taps on two boxes are not a double tap: each lights its own path.
    await leafA.click();
    await leafB.click();
    await expect(litA).toBeVisible();
    await expect(litB).toBeVisible();
  });

  test('the tree card keeps its buttons in place when a path is lit', async ({ page }) => {
    await search(page, 'إن المتقين في');
    const save = page.getByRole('button', { name: 'حفظ الشجرة' }).first();
    await expect(save).toBeVisible();
    // Measured once the fonts are in, so a late font's width is not taken for a move.
    await page.evaluate(() => document.fonts.ready);
    const before = await save.boundingBox();
    await page.getByRole('button', { name: `سورة ${S(15)}`, exact: true }).click();
    await expect(page.getByRole('button', { name: `قارن ${S(15)} ٤٥` })).toBeVisible();
    // In place to the pixel: the lit path's text can settle a fraction of a pixel as its font lays out, never a row's height.
    const after = (await save.boundingBox())!;
    expect(Math.abs(after.x - before!.x)).toBeLessThan(1);
    expect(Math.abs(after.y - before!.y)).toBeLessThan(1);
    expect(Math.abs(after.width - before!.width)).toBeLessThan(1);
    // The surah's name comes first, then the ayat, in one label on the right (the matrix's head).
    await expect(page.getByText(`${S(15)} ٤٥–٤٦`, { exact: true }).first()).toBeVisible();
  });

  test('leaves under one branch share one width, and the surah chips head the tree, clear of its buttons', async ({ page }) => {
    await search(page, 'إن المتقين في');
    await page.evaluate(() => document.fonts.ready);
    const tur = (await page.getByRole('button', { name: new RegExp(`^${S(52)} ١٧ `) }).first().boundingBox())!;
    const qamar = (await page.getByRole('button', { name: new RegExp(`^${S(54)} ٥٤ `) }).first().boundingBox())!;
    expect(Math.abs(tur.width - qamar.width)).toBeLessThan(1);
    const chip = (await page.getByRole('button', { name: `سورة ${S(52)}` }).boundingBox())!;
    const save = (await page.getByRole('button', { name: 'حفظ الشجرة' }).filter({ visible: true }).first().boundingBox())!;
    expect(chip.y + chip.height).toBeLessThanOrEqual(tur.y);
    expect(chip.y + chip.height).toBeLessThanOrEqual(save.y);
  });
});

test('a surah searched for in the compare list opens beside its pair', async ({ page }) => {
  await open(page, '/compare');
  const picker = page.getByRole('button', { name: /^اختر سورتين:/ });
  await expect(picker).not.toHaveAccessibleName(new RegExp(S(52)));
  await picker.click();
  await page.getByLabel(/^ابحث عن سورة/).fill('الطور');
  await page.getByRole('dialog').getByRole('button', { name: new RegExp(S(52)) }).first().click();
  await expect(picker).toHaveAccessibleName(new RegExp(S(52)));
});

test('a compare card kept as its matrix has no tree and no tree button', async ({ page }) => {
  // al-Fatiha and al-Nisa open first, and their one card (1:6 against 4:68) shares no two words in a row.
  await open(page, '/compare');
  await expect(page.getByRole('button', { name: 'التحريك، القراءة' }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: new RegExp(`^اختر سورتين:.*${S(1)}`) })).toBeVisible();
  // The pager keeps the next pair's card drawn beside the screen, with its own buttons: only the card on screen counts,
  // once its row is there.
  await expect.poll(async () => (await onScreen(page, page.getByRole('button', { name: 'التحريك، القراءة' }))).length).toBeGreaterThan(0);
  for (const name of ['عرض المصفوفة', 'عرض الشجرة']) expect(await onScreen(page, page.getByRole('button', { name }))).toEqual([]);
});

test.describe('a saved compare card', () => {
  // Adam's story in al-A'raf and Taha, a compare card that belongs to a tree.
  test.use({ seed: { bookmarks: [{ id: 'compare:7:11-19|20:115-119', text: 'وَلَقَدۡ خَلَقۡنَٰكُمۡ …', href: '/quran/compare?a=7&b=20', savedAt: Date.now() }] } });

  test('it shows in full with the compare card\'s own way to its tree, while the branches tab opens on its index', async ({ page }) => {
    await open(page, '/');
    await openTool(page, 'مدونتي');
    // Saved, it shows as the compare card itself (owner, 2026-12-04: saved cards in full), with the buttons it has in the feed.
    await expect(page.getByRole('button', { name: 'افتحها في المقارنة' }).filter({ visible: true })).toHaveCount(1);
    await page.getByRole('button', { name: 'افتح في متشابهات القرآن', exact: true }).filter({ visible: true }).first().click();
    await expect(page).toHaveURL(/\/branches/);
    await expect(page.getByRole('button', { name: `قراءة ${S(7)} ١١` }).first()).toBeVisible();
    // The branches tab opens on its index; its first card opens as the matrix.
    await open(page, '/branches');
    await page.getByRole('link', { name: /^الفَاتِحَةْ ١: / }).first().click();
    await expect(page.getByRole('button', { name: /^قراءة / }).first()).toBeVisible();
    await expect(page.getByRole('button', { name: 'عرض المصفوفة' })).toHaveCount(0);
  });
});

test.describe('a long story compare', () => {
  test.use({ seed: { 'compare-place': { lead: 2, other: 7 } } });

  // Owner, 2026-12-23: the page was too long to see where a card ends. Every card but the first is folded to its top stripe.
  test('the page is a list of folded cards, each opened and folded by a tap', async ({ page }) => {
    await open(page, '/compare');
    const fold = page.getByRole('button', { name: 'اطوِ البطاقة' });
    await expect.poll(async () => (await onScreen(page, fold)).length).toBe(1);
    const stripe = page.getByRole('button', { name: `افتح مقارنة ${S(2)} ٣٠–٣٤ و${S(7)} ١١–١٨`, exact: true });
    await expect.poll(async () => (await onScreen(page, stripe)).length).toBe(1);
    const [at] = await onScreen(page, stripe);
    await stripe.nth(at).click();
    await expect.poll(async () => (await onScreen(page, page.getByRole('button', { name: `اقرأ ${S(2)} ٣٠–٣٤ في المصحف` }))).length).toBe(1);
    const folds = await onScreen(page, fold);
    await fold.nth(folds[folds.length - 1]).click();
    // Folding a card longer than the screen brings its stripe back into view, not a place further down the list.
    await expect.poll(async () => (await onScreen(page, stripe)).length).toBe(1);
  });

  // Owner, 2026-12-23: a story opens side by side, and a part only one surah tells faces an empty space, with no sentence about it.
  test('a story opens in two lanes, a part one surah tells beside an empty one, and stacks by its switch', async ({ page }) => {
    await open(page, '/compare');
    const stripe = page.getByRole('button', { name: `افتح مقارنة ${S(2)} ٣٠–٣٤ و${S(7)} ١١–١٨`, exact: true });
    await expect.poll(async () => (await onScreen(page, stripe)).length).toBe(1);
    const [at] = await onScreen(page, stripe);
    await stripe.nth(at).click();
    const lone = page.getByRole('button', { name: `اطوِ ${S(2)} ٣٠–٣٣`, exact: true });
    const shared = page.getByRole('button', { name: `اطوِ ${S(2)} ٣٤`, exact: true });
    const other = page.getByRole('button', { name: `اطوِ ${S(7)} ١١`, exact: true });
    await expect(lone).toHaveCount(1);
    const box = async (of: typeof lone) => (await of.boundingBox())!;
    const middle = page.viewportSize()!.width / 2;
    expect((await box(lone)).x).toBeGreaterThan(middle);
    expect((await box(shared)).x).toBeGreaterThan(middle);
    expect((await box(other)).x).toBeLessThan(middle);
    expect(Math.abs((await box(shared)).y - (await box(other)).y)).toBeLessThan(2);
    await expect(page.getByText('لا تذكر هذا الجزء')).toHaveCount(0);
    const stack = page.getByRole('button', { name: 'السورتان بعضهما تحت بعض' });
    const rows = await onScreen(page, stack);
    await stack.nth(rows[rows.length - 1]).click();
    // Stacked, each surah's ayat sit under a strip that names them (owner, 2026-12-29), a lone part's saying so.
    await expect(page.getByRole('heading', { name: `${S(2)} ٣٠–٣٣، وحدها`, exact: true })).toHaveCount(1);
    const strip = (surah: number, ayat: string) => page.getByRole('button', { name: `اقرأ ${S(surah)} ${ayat} في المصحف`, exact: true });
    expect((await box(strip(7, '١١'))).y).toBeGreaterThan((await box(strip(2, '٣٤'))).y + 44);
  });
});

// see docs/plans/prophet-stories.md
test('a prophet found by an ayah of his story opens as scenes with the book\'s words, as text, and at his places in the mushaf', async ({ page }) => {
  await open(page, '/prophets');
  await page.getByLabel('ابحث في قصص الأنبياء').fill('اركبوا فيها');
  await page.getByRole('link', { name: 'قصة نوح عليه السلام', exact: true }).click();
  await page.getByRole('link', { name: /ٱرۡكَبُواْ فِيهَا/ }).click();
  await expect(page).toHaveURL(/\/scene\?prophet=nuh&at=5/);
  await page.getByRole('button', { name: 'شرح ابن كثير' }).click();
  await expect(page.getByText(drawn('ابْتِدَاءُ سَيْرِهَا'), { exact: false })).toBeVisible();
  await page.goBack();
  await page.getByRole('button', { name: 'اقرأ القصة' }).click();
  await expect(page).toHaveURL(/\/prophet-text\?slug=nuh/);
  await expect(shown(page.getByText(drawn('ابْتِدَاءُ سَيْرِهَا'), { exact: false }))).toBeAttached();
  await page.goBack();
  await expect(shown(page.getByRole('button', { name: new RegExp(`^${S(54)} `) }))).toHaveCount(0);
  await shown(page.getByRole('link', { name: doorTo('في الأحاديث') })).click();
  await expect(shown(page.getByRole('heading', { name: 'القصة في الأحاديث' }))).toBeVisible();
  await expect(shown(page.getByRole('button', { name: /^افتح صحيح البخاري / })).first()).toBeVisible();
  await page.goBack();
  await shown(page.getByRole('link', { name: doorTo('في القرآن') })).click();
  await shown(page.getByRole('button', { name: new RegExp(`^${S(54)} `) })).click();
  await page.getByRole('button', { name: new RegExp(`^اقرأ ${S(54)} .* في المصحف$`) }).click();
  await mushafAt(page, '54', 529);
});

test("the words page opens on the words Ibn Qutaybah explains, in his book's order, each with his words (owner, 2026-12-06)", async ({ page }) => {
  await open(page, '/words');
  await expect(page.getByText(`سورة ${S(1)}`)).toBeVisible();
  const first = page.getByRole('button', { name: /أصناف الخلق/ }).first();
  await expect(first).toContainText('عَٰلَمِين');
  await first.click();
  await expect(page.getByRole('button', { name: /^افتح .* في المصحف$/ }).first()).toBeVisible();
});

test('the words page finds a word and lists its places', async ({ page }) => {
  await open(page, '/words');
  await page.getByLabel('ابحث عن كلمة في القرآن').fill('رحم');
  const word = page.getByRole('button', { name: /، .* مرة$/ }).first();
  await expect(word).toBeVisible();
  await word.click();
  await expect(page.getByRole('button', { name: /^افتح .* في المصحف$/ }).first()).toBeVisible();
});

test('an opened word shows where it gathers: a bar picks a surah, names it with its count and brings its ayat up', async ({ page }) => {
  await open(page, '/words');
  await page.getByLabel('ابحث عن كلمة في القرآن').fill('موسى');
  await page.getByRole('button', { name: /، .* مرة$/ }).first().click();
  const strip = page.getByLabel('عدد مرات ورودها في كل سورة');
  // On the word's own page the chart comes under its card, «أصلها» and its meanings.
  await strip.scrollIntoViewIfNeeded();
  const box = (await strip.boundingBox())!;
  // al-A'raf is the seventh surah from the right.
  await page.mouse.click(box.x + box.width * (1 - 6.5 / 114), box.y + 10);
  // The chart scrolls with the page (owner, 2026-12-18: nothing pinned), so its count line stays under it as the ayat come up.
  await expect(page.getByRole('button', { name: new RegExp(`^افتح ${S(7)} .* في المصحف$`) }).first()).toBeInViewport();
  await expect(page.getByText(`منها ٢١ في ${S(7)}`)).toBeAttached();
  await expect(strip).not.toBeInViewport();
});

// Owner, 2026-12-20: the chart sits folded until touched, and a word whose places are all in one surah has none.
test('a word\'s chart starts folded and grows at the first touch, and a word of one surah has no chart', async ({ page }) => {
  await open(page, '/words');
  await page.getByLabel('ابحث عن كلمة في القرآن').fill('موسى');
  await page.getByRole('button', { name: /، .* مرة$/ }).first().click();
  const strip = page.getByLabel('عدد مرات ورودها في كل سورة');
  await strip.scrollIntoViewIfNeeded();
  // Owner, 2026-12-30: the ends name the first and last surah, so a few bars still read as a chart.
  for (const surah of [1, 114]) await expect(page.getByText(S(surah), { exact: true }).last()).toBeVisible();
  const folded = (await strip.boundingBox())!;
  await page.mouse.click(folded.x + folded.width * (1 - 6.5 / 114), folded.y + 10);
  await expect.poll(async () => (await strip.boundingBox())?.height ?? 0).toBeGreaterThan(folded.height * 2);
  await open(page, '/words');
  await page.getByLabel('ابحث عن كلمة في القرآن').fill('الراشدون');
  await page.getByRole('button', { name: /، مرة$/ }).first().click();
  await expect(page.getByRole('button', { name: /^افتح .* في المصحف$/ }).first()).toBeVisible();
  await expect(page.getByLabel('عدد مرات ورودها في كل سورة')).toHaveCount(0);
});

test("a word's page opens with al-Raghib's words on its root and Ibn Qutaybah's meanings at their whole ayat, each opening his entry", async ({ page }) => {
  await open(page, '/words');
  await page.getByLabel('ابحث عن كلمة في القرآن').fill('فتنة');
  await page.getByRole('button', { name: /^فِتۡنَة، / }).click();
  await expect(page.getByText(/^أصل الفَتْنِ: إدخال الذّهب النار/)).toBeVisible();
  // Each place (owner, 2026-11-28; one at a time behind its chip, 2026-12-18): its whole ayah with his words lit, then the
  // place and his meaning; the first is open.
  const places = page.getByRole('tablist', { name: 'مواضع معانيها' }).getByRole('tab');
  await expect(places.first()).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByText(/والفتنة تتصرف على وجوه/)).toHaveCount(0);
  await places.filter({ hasText: `${S(3)} ٧` }).click();
  await expect(page.getByRole('button', { name: `افتح ${S(3)} ٧ في المصحف`, exact: true }).first()).toBeVisible();
  await expect(page.getByText('معناها: الكفر', { exact: true })).toBeVisible();
  await expect(page.getByText(/والفتنة تتصرف على وجوه/).filter({ visible: true })).toBeVisible();
  // «كاملًا» brings al-Raghib's whole article in the page's own section.
  await page.getByRole('button', { name: 'كلام الراغب فيها كاملًا' }).click();
  await expect(page.getByRole('tab', { name: 'الراغب' })).toHaveAttribute('aria-selected', 'true');
});

test("a word's page shows the Mukhtar al-Sihah entry of its root whole, with its page under it (owner, 2026-12-04)", async ({ page }) => {
  await open(page, '/words');
  await page.getByLabel('ابحث عن كلمة في القرآن').fill('برم');
  await page.getByRole('button', { name: /^مُبۡرِمُون، / }).click();
  await page.getByRole('tab', { name: 'مختار الصحاح' }).click();
  await expect(page.getByText(/^ب ر م: \(بَرِمَ\) بِهِ مِنْ بَابِ طَرِبَ .+ وَهِيَ الْقِدْرُ\.$/)).toBeVisible();
  await expect(page.getByRole('button', { name: 'المصدر: مختار الصحاح' })).toBeVisible();
});

test("a word's page and the dictionary entry page show Ibn Faris's whole entry on the root, without the editor's notes (owner, 2026-12-04)", async ({ page }) => {
  await open(page, '/words');
  await page.getByLabel('ابحث عن كلمة في القرآن').fill('برم');
  await page.getByRole('button', { name: /^مُبۡرِمُون، / }).click();
  await page.getByRole('tab', { name: 'ابن فارس' }).click();
  const entry = page.getByText(/^برم\s+الباء والراء والميم /);
  await expect(entry).toBeVisible();
  await expect(entry).not.toContainText('(^');
  await expect(page.getByRole('button', { name: 'المصدر: مقاييس اللغة' })).toBeVisible();
  await open(page, '/lexicon');
  await page.getByLabel('ابحث عن كلمة أو جذر في مختار الصحاح').fill('ب ر م');
  await page.getByRole('link', { name: 'ب ر م' }).click();
  await expect(page.getByText(/^برم\s+الباء والراء والميم/)).toBeVisible();
});

test("«المعجم» finds a root typed with spaces, shows its whole entry and the root's Quran words, and follows a cross-reference to the entry it names, with its own line said once", async ({ page }) => {
  await open(page, '/lexicon');
  const search = page.getByLabel('ابحث عن كلمة أو جذر في مختار الصحاح');
  await search.fill('ك ت ب');
  await page.getByRole('link', { name: 'ك ت ب' }).click();
  await expect(page.getByText(/^ك ت ب: \(كَتَبَ\) مِنْ بَابِ نَصَرَ[^]+عَتَقَ\.$/)).toBeVisible();
  await page.getByRole('button', { name: /^كِتَٰب، / }).click();
  await expect(page).toHaveURL(/\/word\?ids=/);
  await open(page, '/lexicon');
  await page.getByLabel('ابحث عن كلمة أو جذر في مختار الصحاح').fill('آفة');
  await page.getByRole('link', { name: 'آفَةٌ فِي أوف.' }).click();
  await expect(page.getByText(/^أوف: \(الْآفَةُ\) الْعَاهَةُ/)).toBeVisible();
  await expect(page.getByText('آفَةٌ فِي أوف.', { exact: true }).filter({ visible: true })).toHaveCount(1);
});

test("a word's page holds Ibn Qutaybah's note on a phrase that explains it, and a phrase explained whole under «في عبارة»", async ({ page }) => {
  await open(page, '/words');
  await page.getByLabel('ابحث عن كلمة في القرآن').fill('ريب');
  await page.getByRole('button', { name: /^رَيۡب، / }).click();
  // His note is a branch of the word's meanings at the top too; the book's own section adds its card under them.
  const note = page.getByText(drawn('لا شكَّ فيه'), { exact: false });
  await expect(note.first()).toBeVisible();
  const before = await note.count();
  await page.getByRole('tab', { name: 'ابن قتيبة' }).click();
  await expect(note).toHaveCount(before + 1);
  await open(page, '/words');
  await page.getByLabel('ابحث عن كلمة في القرآن').fill('نخل');
  await page.getByRole('button', { name: /^نَخۡل، / }).click();
  await page.getByRole('tab', { name: 'ابن قتيبة' }).click();
  await expect(page.getByText('في عبارة', { exact: true })).toBeVisible();
  await expect(page.getByText('أي طوالا', { exact: false })).toHaveCount(0);
});

test("a word's tabs stay in place when Ibn Faris's entry loads after them, so a tap on one is not lost", async ({ page }) => {
  await open(page, '/words');
  await page.getByLabel('ابحث عن كلمة في القرآن').fill('نخل');
  await page.getByRole('button', { name: /^نَخۡل، / }).click();
  const early = await page.getByRole('tab', { name: 'ابن قتيبة' }).elementHandle();
  await expect(page.getByRole('tab', { name: 'ابن فارس' })).toBeVisible();
  expect(await early!.evaluate(tab => tab.isConnected)).toBe(true);
});

test('the balagha terms list finds a term, opens its definition and examples, and an example opens the reader', async ({ page }) => {
  await open(page, '/');
  await tab(page, 'القرآن').click();
  await page.getByRole('link', { name: doorTo('البلاغة') }).click();
  await page.getByRole('textbox', { name: 'ابحث عن مصطلح' }).fill('الجناس');
  await page.getByRole('link', { name: 'الجناس', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'الجناس', exact: true })).toBeVisible();
  await expect(page.getByText('تعريفه', { exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: /^أمثلته في الإتقان/ })).toBeVisible();
  await page.getByRole('button', { name: `افتح ${S(75)} ٢٩ في المصحف` }).first().click();
  await mushafAt(page, '75:29', 578);
});

// Owner, 2026-12-12: a Tuhfa chapter and a balagha example save from their own page, and «مدونتي» draws each as its card.
test('a Tuhfa chapter and a balagha example saved on their pages come up in «مدونتي»', async ({ page }) => {
  await open(page, '/tuhfa');
  await page.getByRole('button', { name: 'احفظ البطاقة' }).first().click();
  await open(page, '/term?name=الجناس');
  await page.getByRole('button', { name: 'احفظ البطاقة' }).nth(1).click();
  await open(page, '/library');
  await expect(page.getByText(/^مصطلح، محفوظ /)).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'افتح المنظومة' })).toBeVisible();
  await expect(page.getByText('من أمثلة البلاغة')).toBeVisible();
});

// Owner, 2026-12-12: an ayah page section saves the card the home feed draws for it.
test('a section of an ayah page saves the card the home feed draws for that ayah', async ({ page }) => {
  for (const part of ['irab', 'words']) {
    await open(page, `/ayah-part?key=112:1&part=${part}`);
    await page.getByRole('button', { name: 'احفظ البطاقة' }).first().click();
  }
  await open(page, '/library');
  await expect(page.getByText(/^آية، محفوظة /)).toBeVisible();
  await expect(page.getByRole('button', { name: 'افتح إعراب الآية', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'من غريب القرآن' })).toBeVisible();
});

// Owner, 2026-12-13: an i'rab saved on the ayah page comes back on the word the reader picked.
test("an i'rab saved on the ayah page comes back in «مدونتي» on the picked word", async ({ page }) => {
  await open(page, '/ayah-part?key=112:1&part=irab');
  const last = page.getByRole('tablist', { name: 'كلمات الآية' }).getByRole('tab').last();
  const word = (await last.textContent()) ?? '';
  await last.click();
  await expect(last).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('button', { name: 'احفظ البطاقة' }).click();
  await open(page, '/library');
  await expect(page.getByRole('tablist', { name: 'كلمات الآية' }).getByRole('tab', { name: word, selected: true })).toBeVisible();
});
