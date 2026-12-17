import { expect, test, type Page } from '@playwright/test';
import { fetchBatches } from './helpers';

async function visibleCardTitles(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll('article h3')].map((heading) => (heading.textContent ?? '').trim()),
  );
}

async function visiblePrices(page: Page): Promise<number[]> {
  return page.evaluate(() =>
    [...document.querySelectorAll('article .kh-price')].map((element) =>
      Number((element.textContent ?? '').replace(/[^\d]/g, '')),
    ),
  );
}

async function expectTitlesToMatchApi(page: Page, expectedTitles: string[]): Promise<void> {
  await expect
    .poll(async () => [...new Set(await visibleCardTitles(page))].sort())
    .toEqual([...new Set(expectedTitles)].sort());
}

function filterForm(page: Page) {
  return page.locator('form.kh-dock');
}

test('search narrows the batches to the searched crop', async ({ page }) => {
  await page.goto('/batches');
  await expect(page.getByRole('heading', { name: 'Find your next harvest' })).toBeVisible();
  await filterForm(page).getByLabel('Search', { exact: true }).fill('Chinigura');
  await filterForm(page).getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL(/[?&]search=Chinigura([&#]|$)/);
  await expect(page.locator('article h3').first()).toBeVisible();
  const api = await fetchBatches({ search: 'Chinigura', page: '1' });
  await expectTitlesToMatchApi(page, api.batches.map((batch) => batch.title));
  const titles = await visibleCardTitles(page);
  expect(titles.length).toBeGreaterThan(0);
  for (const title of titles) {
    expect(title.toLowerCase()).toContain('chinigura');
  }
});

test('category chip filters to one category', async ({ page }) => {
  await page.goto('/batches');
  await expect(page.getByRole('heading', { name: 'Find your next harvest' })).toBeVisible();
  await page.getByRole('group', { name: 'Crop category' }).getByRole('button', { name: 'Honey & Dairy', exact: true }).click();
  await expect(page).toHaveURL(/category=Honey/);
  await expect(page.locator('article h3').first()).toBeVisible();
  const api = await fetchBatches({ category: 'Honey & Dairy', page: '1' });
  await expectTitlesToMatchApi(page, api.batches.map((batch) => batch.title));
  expect(api.batches.every((batch) => batch.category === 'Honey & Dairy')).toBe(true);
});

test('district filter shows batches from that district only', async ({ page }) => {
  await page.goto('/batches');
  await expect(page.getByRole('heading', { name: 'Find your next harvest' })).toBeVisible();
  await filterForm(page).getByLabel('District', { exact: true }).selectOption('Rajshahi');
  await expect(page).toHaveURL(/district=Rajshahi/);
  await expect(page.locator('article h3').first()).toBeVisible();
  const api = await fetchBatches({ district: 'Rajshahi', page: '1' });
  await expectTitlesToMatchApi(page, api.batches.map((batch) => batch.title));
  const titles = await visibleCardTitles(page);
  for (const title of titles) {
    const card = page.locator('article', { hasText: title }).first();
    await expect(card).toContainText('Rajshahi');
  }
});

test('harvest month filter follows the selected month', async ({ page }) => {
  const monthName = new Date().toLocaleString('en-GB', { month: 'long' });
  await page.goto('/batches');
  await expect(page.getByRole('heading', { name: 'Find your next harvest' })).toBeVisible();
  await filterForm(page).getByLabel('Harvest month', { exact: true }).selectOption({ label: monthName });
  await expect(page).toHaveURL(new RegExp(`month=${String(new Date().getMonth() + 1)}`));
  const api = await fetchBatches({ month: String(new Date().getMonth() + 1), page: '1' });
  await expectTitlesToMatchApi(page, api.batches.map((batch) => batch.title));
});

test('sorting by price orders the cards and can be reversed', async ({ page }) => {
  await page.goto('/batches');
  await expect(page.getByRole('heading', { name: 'Find your next harvest' })).toBeVisible();
  await filterForm(page).getByLabel('Sort by', { exact: true }).selectOption('price-asc');
  await expect(page).toHaveURL(/sort=price-asc/);
  await expect(page.locator('article h3').first()).toBeVisible();
  await expect
    .poll(async () => {
      const prices = await visiblePrices(page);
      return prices.length > 1 && prices.join(',') === [...prices].sort((a, b) => a - b).join(',');
    })
    .toBe(true);
  const ascending = await visiblePrices(page);
  expect(ascending.length).toBeGreaterThan(1);
  expect(ascending).toEqual([...ascending].sort((a, b) => a - b));

  await filterForm(page).getByLabel('Sort by', { exact: true }).selectOption('price-desc');
  await expect(page).toHaveURL(/sort=price-desc/);
  await expect
    .poll(async () => {
      const prices = await visiblePrices(page);
      return prices.join(',') === [...prices].sort((a, b) => b - a).join(',');
    })
    .toBe(true);
  const descending = await visiblePrices(page);
  expect(descending).toEqual([...descending].sort((a, b) => b - a));
  expect(descending[0]).toBeGreaterThan(ascending[0] ?? 0);
});

test('pagination moves to a different page without repeating batches', async ({ page }) => {
  await page.goto('/batches');
  await expect(page.getByRole('heading', { name: 'Find your next harvest' })).toBeVisible();
  const firstPageTitles = await visibleCardTitles(page);
  expect(firstPageTitles.length).toBeGreaterThan(0);
  const pages = page.getByRole('navigation', { name: 'Pages' });
  await expect(pages).toBeVisible();
  await pages.getByRole('link', { name: 'Next' }).click();
  await expect(page).toHaveURL(/page=2([&#]|$)/);
  await expect(page.locator('article h3').first()).toBeVisible();
  await expect
    .poll(async () => {
      const titles = await visibleCardTitles(page);
      return titles.length > 0 && titles.every((title) => !firstPageTitles.includes(title));
    })
    .toBe(true);
  const secondPageTitles = await visibleCardTitles(page);
  expect(secondPageTitles.length).toBeGreaterThan(0);
  expect(secondPageTitles.some((title) => firstPageTitles.includes(title))).toBe(false);
  await pages.getByRole('link', { name: 'Previous' }).click();
  await expect(page).not.toHaveURL(/page=2([&#]|$)/);
  await expect.poll(() => visibleCardTitles(page)).toEqual(firstPageTitles);
});

test('a search with no matches shows the empty result and a way back', async ({ page }) => {
  const term = `Zzznope${Date.now().toString(36)}`;
  await page.goto(`/batches?search=${term}`);
  await expect(page.getByRole('heading', { name: new RegExp(`No open batches for "${term}"`) })).toBeVisible();
  await expect(page.locator('article')).toHaveCount(0);
  await page.getByRole('link', { name: 'Clear search and filters' }).click();
  await expect(page.getByRole('heading', { name: 'Find your next harvest' })).toBeVisible();
  await expect(page.locator('article h3').first()).toBeVisible();
});
