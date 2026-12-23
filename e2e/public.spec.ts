import { expect, test } from '@playwright/test';
import { fetchBatches } from './helpers';

test('home page shows the hero, harvest search and open batches', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Pre-order this season/ }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Browse harvests' }).first()).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Open harvest batches' })).toBeVisible();
  await expect(page.getByRole('link', { name: /View details/ }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Log in', exact: true }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: 'Register', exact: true }).first()).toBeVisible();
});

test('about page explains how a batch reaches the buyer', async ({ page }) => {
  await page.goto('/about');
  await expect(page.getByRole('heading', { name: 'A market that opens before the harvest' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'One batch, from field to door' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Browse harvests' }).first()).toBeVisible();
});

test('batches page lists open batches', async ({ page }) => {
  await page.goto('/batches');
  await expect(page.getByRole('heading', { name: 'Find your next harvest' })).toBeVisible();
  await expect(page.getByText(/open batches from verified farms\./)).toBeVisible();
  await expect(page.getByRole('link', { name: /View details/ }).first()).toBeVisible();
});

test('every batch card has the same size', async ({ page }) => {
  await page.goto('/batches');
  await expect(page.getByRole('link', { name: /View details/ }).first()).toBeVisible();
  const sizes = await page.locator('.kh-grid3 article').evaluateAll((cards) => cards.map((card) => `${(card as HTMLElement).offsetWidth}x${(card as HTMLElement).offsetHeight}`));
  expect(sizes.length).toBeGreaterThan(3);
  expect(new Set(sizes).size).toBe(1);
});

test('batch detail page is public and asks a visitor to log in to order', async ({ page }) => {
  const data = await fetchBatches({ available: 'true', limit: '1', sort: 'harvest-asc' });
  const batch = data.batches[0];
  expect(batch).toBeTruthy();
  await page.goto(`/batches/${batch!._id}`);
  await expect(page.getByRole('heading', { name: batch!.title })).toBeVisible();
  await expect(page.getByText(/left to book/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'About this batch' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Pre-order now' })).toBeVisible();
  await expect(page.getByRole('heading', { name: `Keeping and cooking ${batch!.cropName}` })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Log in for AI tips' })).toBeVisible();
});

test('assistant page is public and asks a visitor to log in as a buyer', async ({ page }) => {
  await page.goto('/assistant');
  await expect(page.getByRole('heading', { name: 'Ask about the harvest' })).toBeVisible();
  await expect(page.getByText('Log in with a buyer account to ask a question.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Log in', exact: true }).first()).toBeVisible();
});

test('unknown pages show the not found page', async ({ page }) => {
  await page.goto('/batches/000000000000000000000000');
  await expect(page.getByRole('heading', { name: 'Nothing is planted here' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Back to Home' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Browse harvests' }).first()).toBeVisible();
});
