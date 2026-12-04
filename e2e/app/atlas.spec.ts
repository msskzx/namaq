import { expect, open, tab, test, type Seed } from './fixtures';
import { num } from '../../shared/quran/arabicNumber';
import BATTLES from '../../shared/data/battles/battles.json';

// The maps page (owner, 2026-12-04; sketch /mnt/project-files/maps-page/sketch/ruler-final-dark.png): one map of every place,
// one timeline of years on a ruler with the undated last, every pin with its book, a search in the top bar, and the feed's
// year card opening it at its year.
test('the tarajim tab opens the maps; a year on the ruler lights its places and a search opens a place with its book', async ({ page }) => {
  await open(page, '/');
  await tab(page, 'التراجم').click();
  await page.getByRole('link', { name: 'الخرائط' }).click();
  await expect(page.getByRole('tab', { name: 'في حياته ﷺ' })).toHaveCount(0);
  await page.getByRole('button', { name: 'السنة ٩' }).click();
  await expect(page.getByRole('heading', { name: /^السنة ٩/ })).toBeVisible();
  await expect(page.getByRole('img', { name: /^خريطة: .*تبوك/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'افتح غزوة تبوك' })).toBeVisible();
  await page.getByRole('button', { name: 'السنة ١٥' }).click();
  await expect(page.getByRole('button', { name: 'افتح معركة القادسية' })).toBeVisible();

  // The sheet comes up while a search is typed, so its results stay above the keyboard, and goes back down to show the pick.
  await page.getByLabel('ابحث في الخرائط').fill('اليرموك');
  await expect(page.getByRole('button', { name: 'أنزل اللوح' })).toBeVisible();
  await page.getByRole('button', { name: 'معركة اليرموك' }).click();
  await expect(page.getByRole('button', { name: 'ارفع اللوح' })).toBeVisible();
  // The pin's sheet puts each battle under its place, and one line names the books that place it.
  const sheet = page.getByRole('dialog');
  await expect(sheet.getByRole('button', { name: 'افتح معركة اليرموك' })).toBeVisible();
  await expect(sheet.getByRole('button', { name: /^المصدر: .*معجم البلدان.*GeoNames/ }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'لم يذكر المصدر سنتها' })).toBeVisible();
});

test.describe('the year card', () => {
  test.use({ seed: { bookmarks: [{ id: 'card:battle-year:5', text: '', href: '', savedAt: Date.now() }] } satisfies Seed });
  test('shows the year on the map, its button under the card, and opens the maps at that year', async ({ page }) => {
    await open(page, '/library');
    await expect(page.getByRole('img', { name: /^خريطة: .*المدينة/ })).toBeVisible();
    await page.getByRole('button', { name: 'افتح السنة ٥ في الخرائط' }).click();
    await expect(page).toHaveURL(/\/atlas\?year=5/);
    await expect(page.getByRole('button', { name: 'افتح غزوة الخندق' })).toBeVisible();
  });
});

// «أين كانت؟» (owner, 2026-11-23): the reader taps a place on the map; the pins name no place until answered.
test('«أين كانت؟» asks a battle\'s place on the map and names the places once answered', async ({ page }) => {
  await open(page, '/quiz/solo');
  await page.getByRole('button', { name: 'أين كانت؟' }).click();
  await page.getByRole('button', { name: 'متشابهات القرآن', exact: true }).click();
  await page.getByRole('button', { name: 'ابدأ الاختبار' }).click();
  const pins = page.getByRole('button', { name: /^موضع [٠-٩]+$/ });
  await expect(pins.first()).toBeVisible();
  await pins.first().click();
  await page.getByRole('button', { name: 'تحقق', exact: true }).click();
  await expect(page.getByRole('button', { name: /^موضع / })).toHaveCount(0);
  await expect(page.getByRole('button', { name: /^المصدر: .*GeoNames، رقم / }).or(page.getByText(/GeoNames/)).first()).toBeVisible();
});

// Owner, 2026-12-04: in year 5 «مكة» sat on the grey pin beside it. Names were placed by a guessed size; this measures
// each drawn name's real ink in Amiri (with its paper halo) and checks no name touches a pin, a city's square or another
// name, in every year that has places.
test('no name on the maps sits on a pin, a city or another name, in any year', async ({ page }) => {
  const years = [...new Set(BATTLES.flatMap(battle => (battle.place && typeof battle.year?.value === 'number' ? [battle.year.value] : [])))];
  expect(years.length).toBeGreaterThan(5);
  for (const year of years) {
    await open(page, `/atlas?year=${year}`);
    await expect(page.getByRole('heading', { name: new RegExp(`^السنة ${num(year)}`) })).toBeVisible();
    const clashes = await page.evaluate(async () => {
      await document.fonts.load('16px Amiri');
      const svg = [...document.querySelectorAll('svg')].find(each => each.querySelector('circle') && each.querySelector('text'));
      if (!svg) return ['no map'];
      const pen = document.createElement('canvas').getContext('2d')!;
      const names = [...svg.querySelectorAll('text')].filter(text => text.getAttribute('stroke') === null).map(text => {
        const size = parseFloat(getComputedStyle(text).fontSize);
        const halo = parseFloat(text.previousElementSibling?.getAttribute('stroke-width') ?? '0') / 2;
        pen.font = `${size}px Amiri`;
        const ink = pen.measureText(text.textContent ?? '');
        const x = Number(text.getAttribute('x')), y = Number(text.getAttribute('y'));
        const anchor = text.getAttribute('text-anchor');
        const left = anchor === 'start' ? x : anchor === 'end' ? x - ink.width : x - ink.width / 2;
        return { name: text.textContent, box: [left - halo, y - ink.actualBoundingBoxAscent - halo, left + ink.width + halo, y + ink.actualBoundingBoxDescent + halo] };
      });
      const marks = [
        ...[...svg.querySelectorAll('circle')].map(dot => {
          const x = Number(dot.getAttribute('cx')), y = Number(dot.getAttribute('cy')), r = Number(dot.getAttribute('r'));
          return { what: 'pin', box: [x - r, y - r, x + r, y + r] };
        }),
        ...[...svg.querySelectorAll('rect')].filter(square => Number(square.getAttribute('width')) < 20).map(square => {
          const x = Number(square.getAttribute('x')), y = Number(square.getAttribute('y')), side = Number(square.getAttribute('width'));
          return { what: 'city', box: [x, y, x + side, y + side] };
        }),
      ];
      const meet = (a: number[], b: number[]) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
      return names.flatMap((label, i) => [
        ...marks.filter(mark => meet(label.box, mark.box)).map(mark => `${label.name} on a ${mark.what}`),
        ...names.slice(i + 1).filter(other => meet(label.box, other.box)).map(other => `${label.name} on ${other.name}`),
      ]);
    });
    expect(clashes, `year ${year}`).toEqual([]);
  }
});
