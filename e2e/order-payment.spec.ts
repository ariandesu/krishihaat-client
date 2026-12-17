import { expect, test } from '@playwright/test';
import {
  BUYER_EMAIL,
  availableKg,
  fetchBatchById,
  login,
  payAtGateway,
  pickOrderableBatch,
  placeOrderAndCheckout,
  registerAccount,
  tableRow,
  uniqueEmail,
  uniquePhone,
  uniqueToken,
} from './helpers';

test('ordering too little, a fraction and too much is refused before checkout', async ({ page }) => {
  const batch = await pickOrderableBatch();
  await login(page, BUYER_EMAIL);
  await page.goto(`/batches/${batch._id}`);
  const quantity = page.getByLabel(/Quantity \(kg\)/);
  await expect(quantity).toBeVisible();
  await page.getByLabel('Delivery address', { exact: true }).fill('House 12, Test Road, Dhaka');

  await quantity.fill(String(batch.minOrderKg - 1));
  await page.getByRole('button', { name: 'Pre-order now' }).click();
  await expect(page.getByText(`The smallest order is ${batch.minOrderKg} kg`)).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/batches/${batch._id}`));

  const fresh = await fetchBatchById(batch._id);
  await quantity.fill(`${fresh.minOrderKg}.5`);
  await page.getByRole('button', { name: 'Pre-order now' }).click();
  await expect(page.getByText('Enter a whole number of kilos')).toBeVisible();

  await quantity.fill(String(fresh.availableKg + 1));
  await page.getByRole('button', { name: 'Pre-order now' }).click();
  await expect(page.getByText(`Only ${fresh.availableKg} kg is left`)).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/batches/${batch._id}`));
});

test('paying for an order books it and takes the stock exactly once', async ({ page }) => {
  const batch = await pickOrderableBatch();
  const before = await availableKg(batch._id);
  const quantityKg = batch.minOrderKg;
  await registerAccount(page, {
    accountType: 'user',
    name: `Payer ${uniqueToken()}`,
    email: uniqueEmail('payer'),
    phone: uniquePhone(),
    district: 'Dhaka',
  });
  const orderId = await placeOrderAndCheckout(page, batch, quantityKg);
  await expect(page.getByRole('heading', { name: 'How would you like to pay?' })).toBeVisible();
  expect(await availableKg(batch._id)).toBe(before);

  await payAtGateway(page, 'Pay');
  await expect(page).toHaveURL(new RegExp(`/payment/success\\?order=${orderId}`));
  await expect(page.getByRole('heading', { name: new RegExp(`Your ${quantityKg} kg is booked`) })).toBeVisible();
  await expect.poll(() => availableKg(batch._id)).toBe(before - quantityKg);

  await page.reload();
  await expect(page.getByRole('heading', { name: new RegExp(`Your ${quantityKg} kg is booked`) })).toBeVisible();
  expect(await availableKg(batch._id)).toBe(before - quantityKg);

  await page.goto('/dashboard/user/orders');
  const row = tableRow(page, batch.title);
  await expect(row).toBeVisible();
  await expect(row).toContainText('Confirmed');
  await expect(row).toContainText('Paid');
});

test('a failed payment takes no stock and the same order can then be paid', async ({ page }) => {
  const batch = await pickOrderableBatch();
  const before = await availableKg(batch._id);
  const quantityKg = batch.minOrderKg;
  await login(page, BUYER_EMAIL);
  const orderId = await placeOrderAndCheckout(page, batch, quantityKg);

  await payAtGateway(page, 'Fail the payment');
  await expect(page).toHaveURL(new RegExp(`/payment/fail\\?order=${orderId}`));
  await expect(page.getByRole('heading', { name: 'The payment did not go through' })).toBeVisible();
  await expect(page.getByText('Nothing was charged and no kilos were booked.', { exact: false }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Try paying again' })).toBeVisible();
  expect(await availableKg(batch._id)).toBe(before);

  await page.getByRole('link', { name: 'Try paying again' }).click();
  await expect(page).toHaveURL(new RegExp(`/checkout/${orderId}([/?#]|$)`));
  await expect(page.getByRole('heading', { name: 'How would you like to pay?' })).toBeVisible();

  await payAtGateway(page, 'Pay');
  await expect(page).toHaveURL(new RegExp(`/payment/success\\?order=${orderId}`));
  await expect(page.getByRole('heading', { name: /is booked/ })).toBeVisible();
  await expect.poll(() => availableKg(batch._id)).toBe(before - quantityKg);
});

test('a cancelled payment takes no stock and the same order can then be paid', async ({ page }) => {
  const batch = await pickOrderableBatch();
  const before = await availableKg(batch._id);
  const quantityKg = batch.minOrderKg;
  await login(page, BUYER_EMAIL);
  const orderId = await placeOrderAndCheckout(page, batch, quantityKg);

  await payAtGateway(page, 'Cancel');
  await expect(page).toHaveURL(new RegExp(`/payment/cancel\\?order=${orderId}`));
  await expect(page.getByRole('heading', { name: 'You cancelled the payment' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Try paying again' })).toBeVisible();
  expect(await availableKg(batch._id)).toBe(before);

  await page.getByRole('link', { name: 'Try paying again' }).click();
  await expect(page).toHaveURL(new RegExp(`/checkout/${orderId}([/?#]|$)`));
  await expect(page.getByRole('heading', { name: 'How would you like to pay?' })).toBeVisible();

  await payAtGateway(page, 'Pay');
  await expect(page).toHaveURL(new RegExp(`/payment/success\\?order=${orderId}`));
  await expect(page.getByRole('heading', { name: /is booked/ })).toBeVisible();
  await expect.poll(() => availableKg(batch._id)).toBe(before - quantityKg);
});
