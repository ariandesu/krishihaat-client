import { expect, test } from '@playwright/test';
import {
  ADMIN_EMAIL,
  BUYER_EMAIL,
  OPERATOR_EMAIL,
  expectNoHorizontalOverflow,
  fetchBatches,
  login,
  logout,
} from './helpers';

test.use({ viewport: { width: 390, height: 844 } });

test('public pages are no wider than a 390px phone screen', async ({ page }) => {
  const data = await fetchBatches({ available: 'true', limit: '1', sort: 'harvest-asc' });
  const batch = data.batches[0];
  expect(batch).toBeTruthy();
  const routes: [string, string][] = [
    ['/', 'home'],
    ['/batches', 'batches'],
    [`/batches/${batch!._id}`, 'batch detail'],
    ['/about', 'about'],
    ['/assistant', 'assistant'],
    ['/login', 'login'],
    ['/register', 'register'],
    ['/batches/000000000000000000000000', 'not found'],
  ];
  for (const [path, label] of routes) {
    await page.goto(path);
    await expect(page.locator('body')).toBeVisible();
    await expectNoHorizontalOverflow(page, `${label} (${path})`);
  }
});

test('dashboard pages are no wider than a 390px phone screen', async ({ page }) => {
  const checks: [string, string, string][] = [
    [BUYER_EMAIL, '/dashboard/user', 'buyer overview'],
    [BUYER_EMAIL, '/dashboard/user/orders', 'buyer orders'],
    [BUYER_EMAIL, '/dashboard/user/payments', 'buyer payments'],
    [BUYER_EMAIL, '/dashboard/profile', 'buyer profile'],
    [OPERATOR_EMAIL, '/dashboard/operator', 'operator overview'],
    [OPERATOR_EMAIL, '/dashboard/operator/my-batches', 'operator batches'],
    [OPERATOR_EMAIL, '/dashboard/operator/add-batch', 'operator add batch'],
    [ADMIN_EMAIL, '/dashboard/admin', 'admin overview'],
    [ADMIN_EMAIL, '/dashboard/admin/crops', 'admin crops'],
    [ADMIN_EMAIL, '/dashboard/admin/users', 'admin users'],
    [ADMIN_EMAIL, '/dashboard/admin/batches', 'admin batches'],
    [ADMIN_EMAIL, '/dashboard/admin/transactions', 'admin transactions'],
  ];
  let currentEmail = '';
  for (const [email, path, label] of checks) {
    if (email !== currentEmail) {
      if (currentEmail) await logout(page);
      await login(page, email);
      currentEmail = email;
    }
    await page.goto(path);
    await expect(page.locator('main').first()).toBeVisible();
    await expectNoHorizontalOverflow(page, `${label} (${path})`);
  }
});
