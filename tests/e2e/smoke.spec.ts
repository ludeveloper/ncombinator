import { test, expect } from '@playwright/test';

test('smoke test', async ({ page }) => {
  // 1. Landing Page
  await page.goto('/');
  await expect(page).toHaveTitle(/Nur Combinator/);
  await expect(page.getByText('Hayırda Yarışanların Buluşma Noktası')).toBeVisible();

  // 2. Explore Page
  await page.getByRole('link', { name: 'Projeleri Keşfet' }).click();
  await expect(page).toHaveURL(/.*explore/);
  await expect(page.getByRole('heading', { name: 'Keşfet' })).toBeVisible();
  
  // 3. Auth Page
  await page.goto('/auth');
  await expect(page.getByRole('heading', { name: 'Giriş Yap' })).toBeVisible();
  await expect(page.getByLabel('E-posta')).toBeVisible();
});
