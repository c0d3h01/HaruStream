import { expect, test } from '@playwright/test';

test('mobile navigation reaches the library and keeps playback preferences', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/library');
  await expect(page.getByRole('heading', { name: 'Your list is empty' })).toBeVisible();

  const navigation = page.getByRole('navigation', { name: 'Primary' });
  await expect(navigation.getByRole('link', { name: 'My list' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  await navigation.getByRole('link', { name: 'Settings' }).click();
  const autoplay = page.getByRole('switch', { name: /auto-play next episode/i });
  const original = await autoplay.isChecked();
  await autoplay.setChecked(!original);
  await page.reload();
  if (original) {
    await expect(autoplay).not.toBeChecked();
  } else {
    await expect(autoplay).toBeChecked();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
