import { expect, test } from '@playwright/test';
import {
  BUYER_EMAIL,
  PASSWORD,
  fetchBatches,
  login,
  logout,
  registerAccount,
  uniqueEmail,
  uniquePhone,
  uniqueToken,
} from './helpers';

test('a visitor can register as a buyer and lands on the buyer dashboard', async ({ page }) => {
  const name = `Buyer ${uniqueToken()}`;
  await registerAccount(page, {
    accountType: 'user',
    name,
    email: uniqueEmail('buyer'),
    phone: uniquePhone(),
    district: 'Dhaka',
  });
  await expect(page.getByRole('heading', { name: new RegExp(`Welcome back, ${name.split(' ')[0]}`) })).toBeVisible();
  await expect(page.getByText('Total orders')).toBeVisible();
  await page.reload();
  await expect(page).toHaveURL(/\/dashboard\/user([/?#]|$)/);
  await expect(page.getByText('Total orders')).toBeVisible();
});

test('a visitor can register as an operator and waits for verification', async ({ page }) => {
  const farmName = `Farm ${uniqueToken()}`;
  await registerAccount(page, {
    accountType: 'operator',
    name: `Operator ${uniqueToken()}`,
    email: uniqueEmail('operator'),
    phone: uniquePhone(),
    district: 'Rajshahi',
    farmName,
  });
  await expect(page.getByText(/waiting for admin verification/i)).toBeVisible();
  await expect(page.getByText(new RegExp(farmName))).toBeVisible();
});

test('a wrong password is refused with an explanation and a toast', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email', { exact: true }).fill(BUYER_EMAIL);
  await page.getByLabel('Password', { exact: true }).fill('WrongPass1');
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page.getByText('That email and password do not match. Try again.').first()).toBeVisible();
  await expect(page.locator('[data-sonner-toast]').filter({ hasText: 'That email and password do not match. Try again.' })).toBeVisible();
  await expect(page).toHaveURL(/\/login([/?#]|$)/);
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Log in', exact: true })).toBeEnabled();
});

test('registering with an existing email shows the field error and a toast', async ({ page }) => {
  await page.goto('/register');
  await page.getByRole('radio', { name: /Buyer/ }).check();
  await page.getByLabel('Full name', { exact: true }).fill(`Duplicate ${uniqueToken()}`);
  await page.getByLabel('Email', { exact: true }).fill(BUYER_EMAIL);
  await page.getByLabel('Phone', { exact: true }).fill(uniquePhone());
  await page.getByLabel('District', { exact: true }).selectOption('Dhaka');
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await expect(page.getByText('That email already has an account. Log in instead.').first()).toBeVisible();
  await expect(page.locator('[data-sonner-toast]').filter({ hasText: 'That email already has an account. Log in instead.' })).toBeVisible();
  await expect(page.getByLabel('Email', { exact: true })).toHaveAttribute('aria-invalid', 'true');
  await expect(page).toHaveURL(/\/register([/?#]|$)/);
});

test('logging out returns home and protects the dashboard again', async ({ page }) => {
  await login(page, BUYER_EMAIL);
  await expect(page.getByText('Total orders')).toBeVisible();
  await logout(page);
  await expect(page.getByText('You are logged out')).toBeVisible();
  await page.goto('/dashboard/user/orders');
  await expect(page).toHaveURL(/\/login\?next=%2Fdashboard%2Fuser%2Forders/);
  await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();
});

test('login returns the visitor to the protected page they wanted', async ({ page }) => {
  await page.goto('/dashboard/user/orders');
  await expect(page).toHaveURL(/\/login\?next=/);
  await page.getByLabel('Email', { exact: true }).fill(BUYER_EMAIL);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard\/user\/orders([/?#]|$)/);
  await expect(page.getByRole('heading', { name: 'My orders' })).toBeVisible();
});

test('login returns the visitor to the batch page they wanted', async ({ page }) => {
  const data = await fetchBatches({ available: 'true', limit: '1', sort: 'harvest-asc' });
  const batch = data.batches[0];
  expect(batch).toBeTruthy();
  await page.goto(`/batches/${batch!._id}`);
  await page.getByRole('link', { name: 'Log in to pre-order' }).click();
  await expect(page).toHaveURL(new RegExp(`/login\\?next=%2Fbatches%2F${batch!._id}`));
  await page.getByLabel('Email', { exact: true }).fill(BUYER_EMAIL);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(new RegExp(`/batches/${batch!._id}([/?#]|$)`));
  await expect(page.getByLabel(/Quantity \(kg\)/)).toBeVisible();
});

test('a login link with a protocol-relative unsafe next address stays on this site', async ({ page }) => {
  await page.goto(`/login?next=${encodeURIComponent('//evil.com/path')}`);
  await page.getByLabel('Email', { exact: true }).fill(BUYER_EMAIL);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard\/user([/?#]|$)/);
  expect(new URL(page.url()).host).toBe('localhost:3000');
});

test('a login link with an absolute unsafe next address stays on this site', async ({ page }) => {
  await page.goto(`/login?next=${encodeURIComponent('https://evil.com/path')}`);
  await page.getByLabel('Email', { exact: true }).fill(BUYER_EMAIL);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard\/user([/?#]|$)/);
  expect(new URL(page.url()).host).toBe('localhost:3000');
});

test('a login link with a dot-segment unsafe next address stays on this site', async ({ page }) => {
  await page.goto(`/login?next=${encodeURIComponent('/.//evil.com/path')}`);
  await page.getByLabel('Email', { exact: true }).fill(BUYER_EMAIL);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard\/user([/?#]|$)/);
  expect(new URL(page.url()).host).toBe('localhost:3000');
});

test('a buyer is refused on the operator and admin dashboards', async ({ page }) => {
  await login(page, BUYER_EMAIL);
  await page.goto('/dashboard/operator');
  await expect(page).toHaveURL(/\/forbidden\?for=operator/);
  await expect(page.getByRole('heading', { name: 'This page is for operators' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Go to my dashboard' })).toHaveAttribute('href', '/dashboard/user');
  await page.goto('/dashboard/admin');
  await expect(page).toHaveURL(/\/forbidden\?for=admin/);
  await expect(page.getByRole('heading', { name: 'This page is for admins' })).toBeVisible();
});
