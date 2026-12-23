import { expect, type Page } from '@playwright/test';
import type { Batch, BatchPage } from '../src/lib/types';

export const API_URL = 'http://localhost:5000';
export const PASSWORD = 'Harvest1';

export const BUYER_EMAIL = 'buyer@krishihaat.example';
export const OPERATOR_EMAIL = 'operator@krishihaat.example';
export const ADMIN_EMAIL = 'admin@krishihaat.example';
export const UNVERIFIED_OPERATOR_EMAIL = 'jahanara@krishihaat.example';

export function uniqueToken(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function uniqueEmail(prefix: string): string {
  return `${prefix}-${uniqueToken()}@krishihaat.example`;
}

export function uniquePhone(): string {
  const digits = String(Math.floor(Math.random() * 100_000_000)).padStart(8, '0');
  return `017${digits}`;
}

export function futureDate(daysAhead = 30): string {
  return new Date(Date.now() + daysAhead * 86_400_000).toISOString().slice(0, 10);
}

export async function fetchBatches(params: Record<string, string>): Promise<BatchPage> {
  const query = new URLSearchParams(params).toString();
  const response = await fetch(`${API_URL}/api/batches${query ? `?${query}` : ''}`);
  if (!response.ok) throw new Error(`GET /batches failed with ${response.status}`);
  return (await response.json()) as BatchPage;
}

export async function fetchBatchById(id: string): Promise<Batch> {
  const response = await fetch(`${API_URL}/api/batches/${id}`);
  if (!response.ok) throw new Error(`GET /batches/${id} failed with ${response.status}`);
  return (await response.json()) as Batch;
}

export async function availableKg(id: string): Promise<number> {
  return (await fetchBatchById(id)).availableKg;
}

export async function pickOrderableBatch(): Promise<Batch> {
  const page = await fetchBatches({ available: 'true', sort: 'price-asc', limit: '50' });
  const batch =
    page.batches.find((item) => item.minOrderKg >= 2 && item.availableKg >= 100) ??
    page.batches.find((item) => item.availableKg > item.minOrderKg);
  if (!batch) throw new Error('No orderable batch is available from the API');
  return batch;
}

export async function findBatchByToken(token: string): Promise<Batch | undefined> {
  const page = await fetchBatches({ search: token, limit: '50' });
  return page.batches.find((item) => item.title.includes(token));
}

export async function waitForBatchByToken(token: string): Promise<Batch> {
  let found: Batch | undefined;
  await expect
    .poll(
      async () => {
        found = await findBatchByToken(token);
        return found?._id ?? null;
      },
      { timeout: 15_000 },
    )
    .not.toBeNull();
  if (!found) throw new Error(`Batch with token ${token} never appeared`);
  return found;
}

export async function login(page: Page, email: string, password: string = PASSWORD): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('Email', { exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Log in', exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard\/(user|operator|admin)([/?#]|$)/);
}

export async function logout(page: Page): Promise<void> {
  const path = new URL(page.url()).pathname;
  if (path.startsWith('/dashboard')) {
    const visibleLogout = () =>
      page.getByRole('button', { name: 'Log out', exact: true }).filter({ visible: true });
    if ((await visibleLogout().count()) === 0) {
      await page.getByRole('button', { name: 'Open menu' }).click();
    }
    await visibleLogout().first().click();
  } else {
    await page.getByRole('button', { name: /^Account menu for / }).click();
    await page.getByRole('menuitem', { name: 'Log out' }).click();
  }
  await expect.poll(() => new URL(page.url()).pathname).toBe('/');
  const viewportWidth = page.viewportSize()?.width ?? 1280;
  if (viewportWidth >= 768) {
    await expect(page.getByRole('link', { name: 'Log in', exact: true }).first()).toBeVisible();
  } else {
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeVisible();
  }
}

export type RegisterInput = {
  accountType: 'user' | 'operator';
  name: string;
  email: string;
  phone: string;
  district: string;
  password?: string;
  farmName?: string;
};

export async function registerAccount(page: Page, input: RegisterInput): Promise<void> {
  await page.goto('/register');
  if (input.accountType === 'operator') {
    await page.getByRole('radio', { name: /Operator/ }).check();
    await page.getByLabel('Farm or group name', { exact: true }).fill(input.farmName ?? 'Test Farm');
  } else {
    await page.getByRole('radio', { name: /Buyer/ }).check();
  }
  await page.getByLabel('Full name', { exact: true }).fill(input.name);
  await page.getByLabel('Email', { exact: true }).fill(input.email);
  await page.getByLabel('Phone', { exact: true }).fill(input.phone);
  await page.getByLabel('District', { exact: true }).selectOption(input.district);
  await page.getByLabel('Password', { exact: true }).fill(input.password ?? PASSWORD);
  await page.getByRole('button', { name: 'Create account', exact: true }).click();
  await expect(page).toHaveURL(input.accountType === 'operator' ? /\/dashboard\/operator([/?#]|$)/ : /\/dashboard\/user([/?#]|$)/);
}

export async function placeOrderAndCheckout(
  page: Page,
  batch: Batch,
  quantityKg: number,
  options: { deliveryDistrict?: string; address?: string } = {},
): Promise<string> {
  await page.goto(`/batches/${batch._id}`);
  const quantity = page.getByLabel(/Quantity \(kg\)/);
  await expect(quantity).toBeVisible();
  await quantity.fill(String(quantityKg));
  await page.getByLabel('Phone', { exact: true }).fill('01712345607');
  await page.getByLabel('Delivery district', { exact: true }).selectOption(options.deliveryDistrict ?? 'Dhaka');
  await page
    .getByLabel('Delivery address', { exact: true })
    .fill(options.address ?? `House 12, Test Road ${uniqueToken()}, Dhaka`);
  await page.getByRole('button', { name: 'Pre-order now' }).click();
  await expect(page).toHaveURL(/\/checkout\/[a-f\d]{24}([/?#]|$)/i);
  const orderId = new URL(page.url()).pathname.split('/').pop() ?? '';
  expect(orderId).toMatch(/^[a-f\d]{24}$/i);
  return orderId;
}

export async function payAtGateway(page: Page, action: 'Pay' | 'Fail the payment' | 'Cancel'): Promise<void> {
  const payButton = page.getByRole('button', { name: 'Continue to SSLCommerz' });
  await expect(payButton).toBeEnabled();
  await payButton.click();
  await expect.poll(() => page.url()).toContain(':5001/pay/');
  await page.getByRole('button', { name: action, exact: true }).click();
}

/** Checks for a Sonner toast with this text. */
export async function expectToast(page: Page, text: string): Promise<void> {
  await expect(page.locator('[data-sonner-toast]').filter({ hasText: text })).toHaveCount(1);
}

export function tableRow(page: Page, text: string) {
  return page.getByRole('row').filter({ hasText: text });
}

export async function clickRowButton(page: Page, rowText: string, buttonName: string): Promise<void> {
  await tableRow(page, rowText).getByRole('button', { name: buttonName }).click();
}

export async function confirmAlertAction(page: Page, confirmLabel: string): Promise<void> {
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: confirmLabel, exact: true }).click();
}

export type CreateBatchInput = {
  title: string;
  cropName?: string;
  district?: string;
  harvestDaysAhead?: number;
  totalKg?: number;
  pricePerKg?: number;
  minOrderKg?: number;
  deliveryCharge?: number;
  description?: string;
  image?: string;
};

export async function createBatchViaUi(page: Page, input: CreateBatchInput): Promise<void> {
  await page.goto('/dashboard/operator/add-batch');
  await expect(page.getByRole('button', { name: 'Publish batch' })).toBeVisible();
  const cropName = input.cropName ?? 'Bottle Gourd';
  const cropSelect = page.getByLabel('Crop', { exact: true });
  await expect(cropSelect.locator('option', { hasText: cropName })).not.toHaveCount(0);
  await cropSelect.selectOption({ label: cropName });
  await page.getByLabel('Title', { exact: true }).fill(input.title);
  await page
    .getByLabel('Description', { exact: true })
    .fill(input.description ?? 'A test batch added by the automated tests with a full description.');
  await page.getByLabel('Photo link').fill(input.image ?? '/photos/gourd.jpg');
  await page.getByLabel('District', { exact: true }).selectOption(input.district ?? 'Rajshahi');
  await page.getByLabel('Harvest date', { exact: true }).fill(futureDate(input.harvestDaysAhead ?? 30));
  await page.getByLabel('Total kg', { exact: true }).fill(String(input.totalKg ?? 100));
  await page.getByLabel('Price per kg (৳)', { exact: true }).fill(String(input.pricePerKg ?? 50));
  await page.getByLabel('Minimum order (kg)', { exact: true }).fill(String(input.minOrderKg ?? 5));
  await page.getByLabel('Delivery charge (৳)', { exact: true }).fill(String(input.deliveryCharge ?? 60));
  await page.getByRole('button', { name: 'Publish batch', exact: true }).click();
  await expect(page).toHaveURL(/\/dashboard\/operator\/my-batches([/?#]|$)/);
  await expect(tableRow(page, input.title)).toBeVisible();
}

export async function expectNoHorizontalOverflow(page: Page, label: string): Promise<void> {
  const metrics = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(metrics.scrollWidth, `${label} is ${metrics.scrollWidth}px wide on a ${metrics.innerWidth}px screen`).toBeLessThanOrEqual(
    metrics.innerWidth + 1,
  );
}
