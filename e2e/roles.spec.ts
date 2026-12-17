import { expect, test } from '@playwright/test';
import { ADMIN_EMAIL, OPERATOR_EMAIL, login } from './helpers';

test('an operator is refused on the buyer and admin dashboards', async ({ page }) => {
  await login(page, OPERATOR_EMAIL);
  await page.goto('/dashboard/user');
  await expect(page).toHaveURL(/\/forbidden\?for=user/);
  await expect(page.getByRole('heading', { name: 'This page is for buyers' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Go to my dashboard' })).toHaveAttribute('href', '/dashboard/operator');
  await page.goto('/dashboard/admin');
  await expect(page).toHaveURL(/\/forbidden\?for=admin/);
  await expect(page.getByRole('heading', { name: 'This page is for admins' })).toBeVisible();
});

test('an admin is refused on the buyer and operator dashboards', async ({ page }) => {
  await login(page, ADMIN_EMAIL);
  await page.goto('/dashboard/user');
  await expect(page).toHaveURL(/\/forbidden\?for=user/);
  await expect(page.getByRole('heading', { name: 'This page is for buyers' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Go to my dashboard' })).toHaveAttribute('href', '/dashboard/admin');
  await page.goto('/dashboard/operator');
  await expect(page).toHaveURL(/\/forbidden\?for=operator/);
  await expect(page.getByRole('heading', { name: 'This page is for operators' })).toBeVisible();
});
