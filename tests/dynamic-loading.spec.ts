import { test, expect } from '@playwright/test';

test('displays Hello World after clicking Start', async ({ page }) => {
  await page.goto('https://the-internet.herokuapp.com/dynamic_loading/1');

  await expect(
    page.getByRole('heading', { name: 'Dynamically Loaded Page Elements' })
  ).toBeVisible();

  await page.getByRole('button', { name: 'Start' }).click();

  await expect(page.locator('#finish')).toBeVisible({
  timeout: 10000,
});
});