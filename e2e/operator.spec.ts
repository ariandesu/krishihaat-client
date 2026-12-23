import { expect, test } from '@playwright/test';
import {
  BUYER_EMAIL,
  OPERATOR_EMAIL,
  UNVERIFIED_OPERATOR_EMAIL,
  confirmAlertAction,
  createBatchViaUi,
  fetchBatchById,
  findBatchByToken,
  login,
  logout,
  payAtGateway,
  placeOrderAndCheckout,
  tableRow,
  uniqueToken,
  waitForBatchByToken,
} from './helpers';

test('an operator can add a batch and find it in their list and search', async ({ page }) => {
  const token = uniqueToken();
  const title = `Test Harvest ${token}`;
  await login(page, OPERATOR_EMAIL);
  await createBatchViaUi(page, { title, cropName: 'Bottle Gourd', district: 'Rajshahi' });
  const batch = await waitForBatchByToken(token);
  expect(batch.title).toBe(title);
  await page.goto(`/batches/${batch._id}`);
  await expect(page.getByRole('heading', { name: title })).toBeVisible();

  await page.goto('/dashboard/operator/my-batches');
  await tableRow(page, title).getByRole('button', { name: 'Delete' }).click();
  await confirmAlertAction(page, 'Delete batch');
  await expect(tableRow(page, title)).toHaveCount(0);
});

test('an operator can edit a batch they added', async ({ page }) => {
  const token = uniqueToken();
  const title = `Editable Harvest ${token}`;
  const editedTitle = `Edited Harvest ${token}`;
  await login(page, OPERATOR_EMAIL);
  await createBatchViaUi(page, { title, cropName: 'Vine Tomato', district: 'Khagrachhari', pricePerKg: 60 });
  const added = await waitForBatchByToken(token);
  await tableRow(page, title).getByRole('button', { name: 'Edit' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('Title', { exact: true })).toHaveValue(title);
  await dialog.getByLabel('Title', { exact: true }).fill(editedTitle);
  await dialog.getByLabel('Price per kg (৳)', { exact: true }).fill('75');
  await dialog.getByRole('button', { name: 'Save changes' }).click();
  await expect(dialog).toBeHidden();
  await expect(tableRow(page, editedTitle)).toContainText('৳75');
  await expect(tableRow(page, title)).toHaveCount(0);
  const batch = await waitForBatchByToken(token);
  expect(batch.title).toBe(editedTitle);
  expect(batch.harvestDate).toBe(added.harvestDate);
  expect(batch.pricePerKg).toBe(75);
  await tableRow(page, editedTitle).getByRole('button', { name: 'Delete' }).click();
  await confirmAlertAction(page, 'Delete batch');
  await expect(tableRow(page, editedTitle)).toHaveCount(0);
});

test('an operator can dispatch a paid batch and then deliver it', async ({ page }) => {
  const token = uniqueToken();
  const title = `Dispatchable Harvest ${token}`;
  await login(page, OPERATOR_EMAIL);
  await createBatchViaUi(page, { title, cropName: 'Mustard Honey', district: 'Rajshahi', totalKg: 100, minOrderKg: 5 });
  const batch = await waitForBatchByToken(token);

  await logout(page);
  await login(page, BUYER_EMAIL);
  await placeOrderAndCheckout(page, batch, 5);
  await payAtGateway(page, 'Pay');
  await expect(page).toHaveURL(/\/payment\/success\?order=/);
  await expect(page.getByRole('heading', { name: /is booked/ })).toBeVisible();

  await logout(page);
  await login(page, OPERATOR_EMAIL);
  await page.goto('/dashboard/operator/my-batches');
  await tableRow(page, title).getByRole('button', { name: 'Mark dispatched' }).click();
  await confirmAlertAction(page, 'Mark dispatched');
  await expect(tableRow(page, title)).toContainText('Dispatched');
  await expect.poll(async () => (await fetchBatchById(batch._id)).status).toBe('dispatched');

  await tableRow(page, title).getByRole('button', { name: 'Mark delivered' }).click();
  await confirmAlertAction(page, 'Mark delivered');
  await expect(tableRow(page, title)).toContainText('Delivered');
  await expect.poll(async () => (await fetchBatchById(batch._id)).status).toBe('delivered');
});

test('cancelling a paid batch marks the buyer order for a refund', async ({ page }) => {
  const token = uniqueToken();
  const title = `Cancellable Harvest ${token}`;
  await login(page, OPERATOR_EMAIL);
  await createBatchViaUi(page, { title, cropName: 'Hill Turmeric', district: 'Rajshahi', totalKg: 100, minOrderKg: 5 });
  const batch = await waitForBatchByToken(token);

  await logout(page);
  await login(page, BUYER_EMAIL);
  await placeOrderAndCheckout(page, batch, 5);
  await payAtGateway(page, 'Pay');
  await expect(page.getByRole('heading', { name: /is booked/ })).toBeVisible();

  await logout(page);
  await login(page, OPERATOR_EMAIL);
  await page.goto('/dashboard/operator/my-batches');
  await tableRow(page, title).getByRole('button', { name: 'Cancel batch' }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toContainText(/Refund Pending/);
  await dialog.getByRole('button', { name: 'Cancel batch', exact: true }).click();
  await expect(tableRow(page, title)).toContainText('Cancelled');

  await logout(page);
  await login(page, BUYER_EMAIL);
  await page.goto('/dashboard/user/orders');
  const buyerRow = tableRow(page, title);
  await expect(buyerRow).toBeVisible();
  await expect(buyerRow).toContainText('Cancelled');
  await expect(buyerRow).toContainText('Refund Pending');
});

test('an operator can delete a batch nobody has ordered from', async ({ page }) => {
  const token = uniqueToken();
  const title = `Deletable Harvest ${token}`;
  await login(page, OPERATOR_EMAIL);
  await createBatchViaUi(page, { title, cropName: 'Red Chilli', district: 'Dinajpur' });
  await tableRow(page, title).getByRole('button', { name: 'Delete' }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toContainText('No one has ordered from it yet');
  await dialog.getByRole('button', { name: 'Delete batch', exact: true }).click();
  await expect(tableRow(page, title)).toHaveCount(0);
  await expect.poll(async () => (await findBatchByToken(token))?._id ?? null).toBeNull();
});

test('the batch orders table shows the delivery district and address', async ({ page }) => {
  const token = uniqueToken();
  const title = `District Harvest ${token}`;
  const address = `House 9, Unique Lane ${token}`;
  await login(page, OPERATOR_EMAIL);
  await createBatchViaUi(page, { title, cropName: 'Bottle Gourd', district: 'Rajshahi', totalKg: 100, minOrderKg: 5 });
  const batch = await waitForBatchByToken(token);

  await logout(page);
  await login(page, BUYER_EMAIL);
  await placeOrderAndCheckout(page, batch, 5, { deliveryDistrict: 'Barishal', address });

  await logout(page);
  await login(page, OPERATOR_EMAIL);
  await page.goto(`/dashboard/operator/my-batches/${batch._id}`);
  const row = tableRow(page, address);
  await expect(row).toBeVisible();
  await expect(row).toContainText('Barishal');
  await expect(row).toContainText(address);
});

test('editing total kg below the sold kilos is refused under the field', async ({ page }) => {
  const token = uniqueToken();
  const title = `Guarded Harvest ${token}`;
  await login(page, OPERATOR_EMAIL);
  await createBatchViaUi(page, { title, cropName: 'Vine Tomato', district: 'Khagrachhari', totalKg: 100, minOrderKg: 5 });
  const batch = await waitForBatchByToken(token);

  await logout(page);
  await login(page, BUYER_EMAIL);
  await placeOrderAndCheckout(page, batch, 5);
  await payAtGateway(page, 'Pay');
  await expect(page).toHaveURL(/\/payment\/success\?order=/);

  await logout(page);
  await login(page, OPERATOR_EMAIL);
  await page.goto('/dashboard/operator/my-batches');
  await tableRow(page, title).getByRole('button', { name: 'Edit' }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const totalKg = dialog.getByLabel('Total kg', { exact: true });
  await totalKg.fill('4');
  await dialog.getByRole('button', { name: 'Save changes' }).click();
  await expect(dialog.getByText('Total kg cannot be less than the kg already sold')).toBeVisible();
  await expect(totalKg).toHaveAttribute('aria-invalid', 'true');
  await expect(dialog).toBeVisible();
  expect((await fetchBatchById(batch._id)).totalKg).toBe(100);
});

test('an unverified operator sees the waiting message and no batch form', async ({ page }) => {
  await login(page, UNVERIFIED_OPERATOR_EMAIL);
  await page.goto('/dashboard/operator/add-batch');
  await expect(page.getByText(/Your account is waiting for admin verification/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Add a batch' })).toBeVisible();
  await expect(page.locator('form')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Add a batch' })).toBeDisabled();
});
