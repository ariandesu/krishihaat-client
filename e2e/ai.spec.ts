import { expect, test } from '@playwright/test';
import { BUYER_EMAIL, fetchBatches, login } from './helpers';

test('the assistant shows the stubbed API reply and its batch', async ({ page }) => {
  const data = await fetchBatches({ available: 'true', limit: '1', sort: 'harvest-asc' });
  const batch = data.batches[0];
  expect(batch).toBeTruthy();
  await page.route('**/api/ai/assistant', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ reply: 'Stubbed assistant reply about the next harvest.', batches: [batch] }),
    }),
  );
  await login(page, BUYER_EMAIL);
  await page.goto('/assistant');
  const question = page.getByLabel('Your question');
  await expect(question).toBeVisible();
  await question.fill('What can I get next month?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByText('Stubbed assistant reply about the next harvest.')).toBeVisible();
  await expect(page.getByText('What can I get next month?')).toBeVisible();
  await expect(page.getByRole('link', { name: new RegExp(batch!.title) })).toBeVisible();
});

test('the assistant shows the API error message and keeps the question', async ({ page }) => {
  await page.route('**/api/ai/assistant', (route) =>
    route.fulfill({
      status: 502,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'The assistant could not answer right now.' }),
    }),
  );
  await login(page, BUYER_EMAIL);
  await page.goto('/assistant');
  const question = page.getByLabel('Your question');
  await expect(question).toBeVisible();
  await question.fill('Which rice is open now?');
  await page.getByRole('button', { name: 'Send' }).click();
  await expect(page.getByText('The assistant could not answer right now.')).toBeVisible();
  await expect(question).toHaveValue('Which rice is open now?');
});

test('crop tips show the stubbed API storage advice and recipe', async ({ page }) => {
  const data = await fetchBatches({ available: 'true', limit: '1', sort: 'harvest-asc' });
  const batch = data.batches[0];
  expect(batch).toBeTruthy();
  await page.route('**/api/ai/crop-tips', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        storage: ['Keep it somewhere cool and dry, away from sunlight.'],
        recipes: [{ title: 'Stubbed Test Recipe', steps: ['Wash it well.', 'Cook it gently and serve.'] }],
      }),
    }),
  );
  await login(page, BUYER_EMAIL);
  await page.goto(`/batches/${batch!._id}`);
  await expect(page.getByRole('heading', { name: `Keeping and cooking ${batch!.cropName}` })).toBeVisible();
  await page.getByRole('button', { name: 'Get AI tips' }).click();
  await expect(page.getByRole('heading', { name: 'Storage' })).toBeVisible();
  await expect(page.getByText('Keep it somewhere cool and dry, away from sunlight.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Stubbed Test Recipe' })).toBeVisible();
  await expect(page.getByText('Wash it well.')).toBeVisible();
  await expect(page.getByText('Cook it gently and serve.')).toBeVisible();
});

test('crop tips show the API error message when the API fails', async ({ page }) => {
  const data = await fetchBatches({ available: 'true', limit: '1', sort: 'harvest-asc' });
  const batch = data.batches[0];
  expect(batch).toBeTruthy();
  await page.route('**/api/ai/crop-tips', (route) =>
    route.fulfill({
      status: 502,
      contentType: 'application/json',
      body: JSON.stringify({ message: 'Crop tips are unavailable right now.' }),
    }),
  );
  await login(page, BUYER_EMAIL);
  await page.goto(`/batches/${batch!._id}`);
  await page.getByRole('button', { name: 'Get AI tips' }).click();
  await expect(page.getByText('Crop tips are unavailable right now.')).toBeVisible();
});
