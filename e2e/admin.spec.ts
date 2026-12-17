import { expect, test } from '@playwright/test';
import {
  ADMIN_EMAIL,
  PASSWORD,
  confirmAlertAction,
  login,
  logout,
  registerAccount,
  tableRow,
  uniqueEmail,
  uniquePhone,
  uniqueToken,
} from './helpers';

test('an admin can add, edit and delete a crop', async ({ page }) => {
  const token = uniqueToken();
  const name = `Test Crop ${token}`;
  await login(page, ADMIN_EMAIL);
  await page.goto('/dashboard/admin/crops');
  await page.getByRole('button', { name: 'Add crop' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByLabel('Crop name', { exact: true }).fill(name);
  await dialog.getByLabel('Category', { exact: true }).selectOption('Fruit');
  await dialog.getByLabel('Season', { exact: true }).fill('May to July');
  await dialog.getByLabel('Photo link').fill('/photos/mango.jpg');
  await dialog.getByLabel('Description', { exact: true }).fill('A crop added by the automated tests.');
  await dialog.getByRole('button', { name: 'Add crop', exact: true }).click();
  await expect(dialog).toBeHidden();
  await expect(tableRow(page, name)).toContainText('May to July');

  await tableRow(page, name).getByRole('button', { name: `Edit ${name}` }).click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('Crop name', { exact: true })).toHaveValue(name);
  await dialog.getByLabel('Season', { exact: true }).fill('June to August');
  await dialog.getByRole('button', { name: 'Save changes' }).click();
  await expect(dialog).toBeHidden();
  await expect(tableRow(page, name)).toContainText('June to August');

  await tableRow(page, name).getByRole('button', { name: `Delete ${name}` }).click();
  await confirmAlertAction(page, 'Delete crop');
  await expect(tableRow(page, name)).toHaveCount(0);
});

test('a crop that is in use cannot be deleted', async ({ page }) => {
  await login(page, ADMIN_EMAIL);
  await page.goto('/dashboard/admin/crops');
  const row = tableRow(page, 'Chinigura Rice');
  await expect(row).toBeVisible();
  await row.getByRole('button', { name: 'Delete Chinigura Rice' }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Delete crop', exact: true }).click();
  await expect(page.getByText('This crop is used by a batch. You can deactivate it instead.')).toBeVisible();
  await dialog.getByRole('button', { name: 'Keep crop' }).click();
  await expect(tableRow(page, 'Chinigura Rice')).toBeVisible();
});

test('an admin can verify and then unverify a new operator', async ({ page }) => {
  const email = uniqueEmail('newoperator');
  const farmName = `Verify Farm ${uniqueToken()}`;
  await registerAccount(page, {
    accountType: 'operator',
    name: `New Operator ${uniqueToken()}`,
    email,
    phone: uniquePhone(),
    district: 'Khulna',
    farmName,
  });
  await expect(page.getByText(/waiting for admin verification/i)).toBeVisible();
  await logout(page);

  await login(page, ADMIN_EMAIL);
  await page.goto('/dashboard/admin/users?role=operator');
  const row = tableRow(page, email);
  await expect(row).toBeVisible();
  await expect(row).toContainText('Waiting');
  await row.getByRole('button', { name: 'Verify' }).click();
  await confirmAlertAction(page, 'Verify');
  await expect(row).toContainText('Verified');

  await logout(page);
  await login(page, email);
  await page.goto('/dashboard/operator/add-batch');
  await expect(page.getByRole('button', { name: 'Publish batch' })).toBeVisible();
  await logout(page);

  await login(page, ADMIN_EMAIL);
  await page.goto('/dashboard/admin/users?role=operator');
  const rowAgain = tableRow(page, email);
  await expect(rowAgain).toContainText('Verified');
  await rowAgain.getByRole('button', { name: 'Unverify' }).click();
  await confirmAlertAction(page, 'Unverify');
  await expect(rowAgain).toContainText('Waiting');

  await logout(page);
  await login(page, email, PASSWORD);
  await page.goto('/dashboard/operator/add-batch');
  await expect(page.getByText(/waiting for admin verification/i)).toBeVisible();
  await expect(page.locator('form')).toHaveCount(0);
});

test('admin user role filters show only that role', async ({ page }) => {
  await login(page, ADMIN_EMAIL);
  await page.goto('/dashboard/admin/users');
  await expect(page.getByRole('heading', { name: 'Users' })).toBeVisible();
  const rows = page.locator('tbody tr');
  await expect(rows.first()).toBeVisible();

  await page.getByRole('group', { name: 'Filter by role' }).getByRole('button', { name: 'Admins', exact: true }).click();
  await expect(page).toHaveURL(/role=admin/);
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText(ADMIN_EMAIL);
  await expect(rows.first()).toContainText('Admin');

  await page.getByRole('group', { name: 'Filter by role' }).getByRole('button', { name: 'Buyers', exact: true }).click();
  await expect(page).toHaveURL(/role=user/);
  await expect
    .poll(async () => {
      const texts = await page.locator('tbody tr').allInnerTexts();
      return texts.length > 1 && texts.every((text) => text.includes('Buyer'));
    })
    .toBe(true);

  await page.getByRole('group', { name: 'Filter by role' }).getByRole('button', { name: 'Operators', exact: true }).click();
  await expect(page).toHaveURL(/role=operator/);
  await expect
    .poll(async () => {
      const texts = await page.locator('tbody tr').allInnerTexts();
      return texts.length > 1 && texts.every((text) => text.includes('Operator'));
    })
    .toBe(true);
});

test('admin batch status filter shows only that status', async ({ page }) => {
  await login(page, ADMIN_EMAIL);
  await page.goto('/dashboard/admin/batches');
  const rows = page.locator('tbody tr');
  await expect(rows.first()).toBeVisible();
  const total = await rows.count();
  expect(total).toBeGreaterThan(1);

  await page.getByRole('group', { name: 'Filter by status' }).getByRole('button', { name: 'Cancelled', exact: true }).click();
  await expect(page).toHaveURL(/status=cancelled/);
  await expect
    .poll(async () => {
      const texts = await page.locator('tbody tr').allInnerTexts();
      return texts.length > 0 && texts.every((text) => text.includes('Cancelled'));
    })
    .toBe(true);
  const cancelledCount = await page.locator('tbody tr').count();
  expect(cancelledCount).toBeLessThan(total);
});

test('the transactions revenue total does not change with the status filter', async ({ page }) => {
  await login(page, ADMIN_EMAIL);
  await page.goto('/dashboard/admin/transactions');
  await expect(page.getByRole('heading', { name: 'Transactions' })).toBeVisible();
  await expect(page.locator('tbody tr').first()).toBeVisible();

  const revenueLabel = page.getByText('Total valid revenue');
  const readTotal = async () => (await revenueLabel.locator('..').innerText()).trim();
  const totalBefore = await readTotal();
  expect(totalBefore).toMatch(/৳[\d,]+/);

  for (const [chip, rowPattern] of [
    ['FAILED', /FAILED/],
    ['VALID', /VALID/],
    ['CANCELLED', /No transactions found|CANCELLED/],
  ] as const) {
    await page.getByRole('group', { name: 'Filter by status' }).getByRole('button', { name: chip, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`status=${chip}`));
    await expect.poll(async () => (await readTotal()) === totalBefore).toBe(true);
    await expect(page.getByText(totalBefore.split('\n').pop() ?? totalBefore)).toBeVisible();
    if (chip !== 'CANCELLED') {
      await expect
        .poll(async () => {
          const texts = await page.locator('tbody tr').allInnerTexts();
          return texts.length > 0 && texts.every((text) => rowPattern.test(text));
        })
        .toBe(true);
    }
  }
});
