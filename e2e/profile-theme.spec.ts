import { expect, test } from '@playwright/test';
import { registerAccount, uniqueEmail, uniquePhone, uniqueToken } from './helpers';

test('a buyer can edit their profile and the changes survive a reload', async ({ page }) => {
  const originalName = `First ${uniqueToken()}`;
  await registerAccount(page, {
    accountType: 'user',
    name: originalName,
    email: uniqueEmail('profile'),
    phone: uniquePhone(),
    district: 'Dhaka',
  });
  await page.goto('/dashboard/profile');
  await expect(page.getByRole('heading', { name: 'Profile' })).toBeVisible();
  const newName = `Changed ${uniqueToken()}`;
  const newAddress = `Changed Address ${uniqueToken()}, Dhaka`;
  await page.getByLabel('Full name', { exact: true }).fill(newName);
  await page.getByLabel('Delivery address', { exact: true }).fill(newAddress);
  await page.getByRole('button', { name: 'Save changes' }).click();
  await expect(page.getByText('Your profile has been updated')).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Full name', { exact: true })).toHaveValue(newName);
  await expect(page.getByLabel('Delivery address', { exact: true })).toHaveValue(newAddress);
});

test('the dark mode toggle is kept after a reload', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Switch between light and dark mode' });
  await expect(toggle).toBeVisible();
  const before = (await page.locator('html').getAttribute('class')) ?? '';
  const wasDark = before.split(/\s+/).includes('dark');
  await toggle.click();
  await expect
    .poll(async () => ((await page.locator('html').getAttribute('class')) ?? '').split(/\s+/).includes('dark'))
    .toBe(!wasDark);
  const afterToggle = (await page.locator('html').getAttribute('class')) ?? '';
  const stored = await page.evaluate(() => localStorage.getItem('theme'));
  expect(stored).toBe(wasDark ? 'light' : 'dark');

  await page.reload();
  await expect
    .poll(async () => ((await page.locator('html').getAttribute('class')) ?? '').split(/\s+/).includes('dark'))
    .toBe(!wasDark);
  expect((await page.locator('html').getAttribute('class')) ?? '').toBe(afterToggle);
});

test('the new theme opens from the toggle, and not for people who prefer less motion', async ({ page }) => {
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Switch between light and dark mode' });
  const isDark = () => page.evaluate(() => document.documentElement.classList.contains('dark'));
  const revealing = () => page.evaluate(() => document.documentElement.dataset.magicuiThemeVt === 'active');
  const before = await isDark();

  await toggle.click();
  expect(await revealing()).toBe(true);
  await expect.poll(revealing).toBe(false);
  expect(await isDark()).toBe(!before);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await toggle.click();
  expect(await revealing()).toBe(false);
  await expect.poll(isDark).toBe(before);
});
